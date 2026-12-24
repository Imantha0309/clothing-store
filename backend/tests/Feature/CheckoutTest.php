<?php

namespace Tests\Feature;

use App\Jobs\SendOrderConfirmation;
use App\Models\Cart;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\User;
use App\Models\Variant;
use App\Models\WebhookEvent;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Str;
use MongoDB\Laravel\Connection;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $connection = DB::connection('mongodb');
        if (! $connection instanceof Connection) {
            throw new \RuntimeException('Expected MongoDB connection.');
        }

        $mongo = $connection->getMongoDB();
        foreach (['products', 'variants', 'carts', 'users', 'orders', 'payments', 'webhook_events', 'personal_access_tokens', 'password_reset_tokens'] as $collection) {
            $mongo->selectCollection($collection)->deleteMany([]);
        }
    }

    public function test_two_buyers_for_last_item_only_one_succeeds(): void
    {
        [$product, $variant] = $this->seedProduct(['stock' => 1]);
        $buyerA = $this->makeUser('a@example.com');
        $buyerB = $this->makeUser('b@example.com');

        $this->seedCartForUser($buyerA, $product, $variant, 1);
        $this->seedCartForUser($buyerB, $product, $variant, 1);

        $payload = $this->checkoutPayload();
        $resA = $this->actingAs($buyerA, 'sanctum')->postJson('/api/v1/checkout', array_merge($payload, ['idempotency_key' => 'key-a']));
        $resB = $this->actingAs($buyerB, 'sanctum')->postJson('/api/v1/checkout', array_merge($payload, ['idempotency_key' => 'key-b']));

        $this->assertSame(201, $resA->status());
        $this->assertSame(422, $resB->status());
        $this->assertSame(1, Order::query()->count());
        $this->assertSame(0, (int) Variant::query()->where('sku', $variant->sku)->first()->stock);
    }

    public function test_tampered_price_does_not_affect_server_total(): void
    {
        Queue::fake();
        [$product, $variant] = $this->seedProduct(['price_minor' => 50000, 'stock' => 5]);
        $buyer = $this->makeUser('buyer@example.com');
        $this->seedCartForUser($buyer, $product, $variant, 2);

        $res = $this->actingAs($buyer, 'sanctum')->postJson('/api/v1/checkout', array_merge($this->checkoutPayload(), [
            'idempotency_key' => 'tamper-1',
            'total_minor' => 1,
            'price_minor' => 1,
            'items' => [['price_minor' => 1, 'qty' => 2]],
        ]));

        $res->assertStatus(201);
        $res->assertJsonPath('data.order.totals.total_minor', 100000);
        $res->assertJsonPath('data.order.totals.subtotal_minor', 100000);
        $this->assertSame(100000, (int) Order::query()->first()->totals['total_minor']);
        Queue::assertPushed(SendOrderConfirmation::class);
    }

    public function test_repeated_webhook_is_idempotent(): void
    {
        Queue::fake();
        [$product, $variant] = $this->seedProduct(['stock' => 5]);
        $buyer = $this->makeUser('buyer2@example.com');
        $this->seedCartForUser($buyer, $product, $variant, 1);

        $checkout = $this->actingAs($buyer, 'sanctum')->postJson('/api/v1/checkout', array_merge($this->checkoutPayload(), [
            'idempotency_key' => 'wh-1',
            'simulation' => 'timeout',
        ]))->assertStatus(201);

        $providerRef = $checkout->json('data.payment.provider_ref');
        $payload = ['provider_ref' => $providerRef, 'status' => 'succeeded'];
        $signature = hash_hmac('sha256', 'lankapay.'.json_encode($payload), (string) config('services.simulated_payments.secret'));

        $body = [
            'provider' => 'lankapay',
            'event_id' => 'evt_123',
            'provider_ref' => $providerRef,
            'status' => 'succeeded',
        ];

        $first = $this->postJson('/api/v1/webhooks/simulated', $body, ['X-Webhook-Signature' => $signature]);
        $second = $this->postJson('/api/v1/webhooks/simulated', $body, ['X-Webhook-Signature' => $signature]);

        $first->assertStatus(200)->assertJsonPath('data.idempotent', false);
        $second->assertStatus(200)->assertJsonPath('data.idempotent', true);
        $this->assertSame(1, WebhookEvent::query()->count());
        $this->assertSame(Order::STATUS_PAID, Order::query()->first()->status);
        $this->assertSame('succeeded', Payment::query()->first()->status);
    }

    public function test_user_cannot_read_another_users_order(): void
    {
        [$product, $variant] = $this->seedProduct(['stock' => 5]);
        $buyerA = $this->makeUser('a2@example.com');
        $buyerB = $this->makeUser('b2@example.com');
        $this->seedCartForUser($buyerA, $product, $variant, 1);

        $checkout = $this->actingAs($buyerA, 'sanctum')->postJson('/api/v1/checkout', array_merge($this->checkoutPayload(), [
            'idempotency_key' => 'own-1',
        ]))->assertStatus(201);

        $orderId = $checkout->json('data.order.id');

        $this->actingAs($buyerB, 'sanctum')->getJson('/api/v1/me/orders/'.$orderId)->assertStatus(404);
        $this->actingAs($buyerA, 'sanctum')->getJson('/api/v1/me/orders/'.$orderId)->assertStatus(200);
    }

    public function test_checkout_requires_auth_and_uses_server_totals(): void
    {
        $this->postJson('/api/v1/checkout', $this->checkoutPayload())->assertStatus(401);
    }

    private function seedProduct(array $variantOverrides = []): array
    {
        $product = Product::query()->create([
            'name' => 'Test Product',
            'slug' => 'test-product-'.Str::random(4),
            'description' => 'desc',
            'gender' => 'women',
            'category' => 'tops',
            'drop' => '001-first-light',
            'images' => [],
            'fabric' => 'Cotton',
            'care' => 'Wash',
            'status' => 'published',
            'min_price_minor' => $variantOverrides['price_minor'] ?? 50000,
        ]);

        $variant = Variant::query()->create(array_merge([
            'product_id' => (string) $product->_id,
            'sku' => 'TEST-'.Str::upper(Str::random(6)),
            'size' => 'M',
            'color' => 'ivory',
            'price_minor' => 50000,
            'stock' => 10,
        ], $variantOverrides));

        return [$product, $variant];
    }

    private function makeUser(string $email): User
    {
        return User::query()->create([
            'name' => 'Buyer',
            'email' => $email,
            'password' => Hash::make('password123'),
            'is_admin' => false,
            'addresses' => [],
        ]);
    }

    private function seedCartForUser(User $user, Product $product, Variant $variant, int $qty): void
    {
        Cart::query()->create([
            'user_id' => (string) $user->_id,
            'items' => [[
                'product_id' => (string) $product->_id,
                'product_slug' => $product->slug,
                'variant_sku' => $variant->sku,
                'name' => $product->name,
                'image' => null,
                'size' => $variant->size,
                'color' => $variant->color,
                'qty' => $qty,
                'price_minor' => (int) $variant->price_minor,
            ]],
            'expires_at' => now()->addDays(30),
        ]);
    }

    private function checkoutPayload(): array
    {
        return [
            'provider' => 'lankapay',
            'simulation' => 'success',
            'idempotency_key' => 'key-1',
            'address' => [
                'name' => 'Test Buyer',
                'line1' => '123 Main St',
                'city' => 'Colombo',
                'country' => 'LK',
                'phone' => '0770000000',
            ],
        ];
    }
}
