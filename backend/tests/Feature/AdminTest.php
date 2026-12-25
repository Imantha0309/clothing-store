<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Models\Variant;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        foreach (['products', 'variants', 'orders', 'audit_logs', 'users'] as $table) {
            DB::table($table)->delete();
        }
    }

    public function test_customer_gets_403_on_every_admin_endpoint(): void
    {
        $customer = User::factory()->create(['is_admin' => false]);
        $product = $this->makeProduct();
        $variant = $this->makeVariant($product);
        $order = $this->makeOrder();

        $endpoints = [
            ['GET', '/api/v1/admin/dashboard'],
            ['GET', '/api/v1/admin/products'],
            ['POST', '/api/v1/admin/products'],
            ['GET', "/api/v1/admin/products/{$product->id}"],
            ['PATCH', "/api/v1/admin/products/{$product->id}"],
            ['DELETE', "/api/v1/admin/products/{$product->id}"],
            ['POST', "/api/v1/admin/products/{$product->id}/images"],
            ['DELETE', "/api/v1/admin/products/{$product->id}/images"],
            ['GET', '/api/v1/admin/variants'],
            ['POST', '/api/v1/admin/variants'],
            ['GET', "/api/v1/admin/variants/{$variant->id}"],
            ['PATCH', "/api/v1/admin/variants/{$variant->id}"],
            ['DELETE', "/api/v1/admin/variants/{$variant->id}"],
            ['GET', '/api/v1/admin/stock/low'],
            ['PATCH', "/api/v1/admin/stock/{$variant->id}"],
            ['GET', '/api/v1/admin/orders'],
            ['GET', "/api/v1/admin/orders/{$order->id}"],
            ['PATCH', "/api/v1/admin/orders/{$order->id}/status"],
            ['GET', '/api/v1/admin/audit-logs'],
        ];

        foreach ($endpoints as [$method, $uri]) {
            $response = $this->actingAs($customer)->json($method, $uri, []);
            $this->assertSame(403, $response->status(), "Expected 403 for {$method} {$uri}, got {$response->status()}");
        }
    }

    public function test_guest_gets_401_on_every_admin_endpoint(): void
    {
        $product = $this->makeProduct();
        $variant = $this->makeVariant($product);
        $order = $this->makeOrder();

        $endpoints = [
            ['GET', '/api/v1/admin/dashboard'],
            ['GET', '/api/v1/admin/products'],
            ['POST', '/api/v1/admin/products'],
            ['GET', "/api/v1/admin/products/{$product->id}"],
            ['PATCH', "/api/v1/admin/products/{$product->id}"],
            ['DELETE', "/api/v1/admin/products/{$product->id}"],
            ['POST', "/api/v1/admin/products/{$product->id}/images"],
            ['DELETE', "/api/v1/admin/products/{$product->id}/images"],
            ['GET', '/api/v1/admin/variants'],
            ['POST', '/api/v1/admin/variants'],
            ['GET', "/api/v1/admin/variants/{$variant->id}"],
            ['PATCH', "/api/v1/admin/variants/{$variant->id}"],
            ['DELETE', "/api/v1/admin/variants/{$variant->id}"],
            ['GET', '/api/v1/admin/stock/low'],
            ['PATCH', "/api/v1/admin/stock/{$variant->id}"],
            ['GET', '/api/v1/admin/orders'],
            ['GET', "/api/v1/admin/orders/{$order->id}"],
            ['PATCH', "/api/v1/admin/orders/{$order->id}/status"],
            ['GET', '/api/v1/admin/audit-logs'],
        ];

        foreach ($endpoints as [$method, $uri]) {
            $response = $this->json($method, $uri, []);
            $this->assertSame(401, $response->status(), "Expected 401 for {$method} {$uri}, got {$response->status()}");
        }
    }

    public function test_customer_with_real_bearer_token_gets_403_on_admin_endpoint(): void
    {
        $customer = User::factory()->create(['is_admin' => false]);
        $token = $customer->createToken('api')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/v1/admin/products');

        $response->assertStatus(403);
    }

    public function test_admin_can_crud_products_and_publish(): void
    {
        $admin = User::factory()->admin()->create();

        $create = $this->actingAs($admin)->postJson('/api/v1/admin/products', [
            'name' => 'Linen Shirt',
            'slug' => 'linen-shirt',
            'description' => 'Lightweight',
            'gender' => 'women',
            'category' => 'tops',
            'drop' => '001-first-light',
            'fabric' => 'Linen',
            'care' => 'Hand wash',
            'status' => 'draft',
        ]);
        $create->assertStatus(201)->assertJsonPath('data.status', 'draft');

        $id = $create->json('data.slug');
        $product = Product::query()->where('slug', 'linen-shirt')->firstOrFail();

        $update = $this->actingAs($admin)->patchJson("/api/v1/admin/products/{$product->id}", [
            'status' => 'published',
            'name' => 'Linen Shirt Updated',
        ]);
        $update->assertStatus(200)->assertJsonPath('data.status', 'published')->assertJsonPath('data.name', 'Linen Shirt Updated');

        $index = $this->actingAs($admin)->getJson('/api/v1/admin/products');
        $index->assertStatus(200);
        $this->assertCount(1, $index->json('data'));

        $delete = $this->actingAs($admin)->deleteJson("/api/v1/admin/products/{$product->id}");
        $delete->assertStatus(200)->assertJson(['deleted' => true]);
        $this->assertSame(0, Product::query()->count());
    }

    public function test_admin_can_search_products(): void
    {
        $admin = User::factory()->admin()->create();
        $this->makeProduct(['name' => 'Linen Shirt', 'slug' => 'linen-shirt']);
        $this->makeProduct(['name' => 'Silk Dress', 'slug' => 'silk-dress']);

        $response = $this->actingAs($admin)->getJson('/api/v1/admin/products?q=linen');

        $response->assertStatus(200);
        $data = $response->json('data');
        $this->assertCount(1, $data);
        $this->assertSame('linen-shirt', $data[0]['slug']);
    }

    public function test_admin_can_crud_variants_and_min_price_updates(): void
    {
        $admin = User::factory()->admin()->create();
        $product = $this->makeProduct();

        $create = $this->actingAs($admin)->postJson('/api/v1/admin/variants', [
            'product_id' => (string) $product->id,
            'sku' => 'LINEN-S-IVORY',
            'size' => 'S',
            'color' => 'ivory',
            'price_minor' => 5000,
            'stock' => 10,
        ]);
        $create->assertStatus(201);

        $product->refresh();
        $this->assertSame(5000, $product->min_price_minor);

        $variant = Variant::query()->where('sku', 'LINEN-S-IVORY')->firstOrFail();

        $this->actingAs($admin)->postJson('/api/v1/admin/variants', [
            'product_id' => (string) $product->id,
            'sku' => 'LINEN-M-IVORY',
            'size' => 'M',
            'color' => 'ivory',
            'price_minor' => 3000,
            'stock' => 5,
        ])->assertStatus(201);

        $product->refresh();
        $this->assertSame(3000, $product->min_price_minor);

        $this->actingAs($admin)->patchJson("/api/v1/admin/variants/{$variant->id}", [
            'price_minor' => 2000,
        ])->assertStatus(200);

        $product->refresh();
        $this->assertSame(2000, $product->min_price_minor);

        $this->actingAs($admin)->deleteJson("/api/v1/admin/variants/{$variant->id}")->assertStatus(200);
        $product->refresh();
        $this->assertSame(3000, $product->min_price_minor);
    }

    public function test_admin_can_upload_product_image(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();
        $product = $this->makeProduct();

        $response = $this->actingAs($admin)->postJson("/api/v1/admin/products/{$product->id}/images", [
            'image' => UploadedFile::fake()->createWithContent(
                'hero.png',
                base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')
            ),
        ]);

        $response->assertStatus(201);
        $images = $response->json('data.images');
        $this->assertCount(1, $images);
        $this->assertIsString($images[0]);
    }

    public function test_admin_image_upload_rejects_invalid_type_and_oversize(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();
        $product = $this->makeProduct();

        $badType = $this->actingAs($admin)->postJson("/api/v1/admin/products/{$product->id}/images", [
            'image' => UploadedFile::fake()->create('bad.gif', 10, 'image/gif'),
        ]);
        $badType->assertStatus(422);

        $tooLarge = $this->actingAs($admin)->postJson("/api/v1/admin/products/{$product->id}/images", [
            'image' => UploadedFile::fake()->create('big.jpg', 6000, 'image/jpeg'),
        ]);
        $tooLarge->assertStatus(422);

        $product->refresh();
        $this->assertSame([], $product->images ?? []);
    }

    public function test_admin_can_delete_product_image(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();
        $product = $this->makeProduct();

        $upload = $this->actingAs($admin)->postJson("/api/v1/admin/products/{$product->id}/images", [
            'image' => UploadedFile::fake()->createWithContent(
                'hero.png',
                base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')
            ),
        ])->assertStatus(201);

        $image = $upload->json('data.images.0');
        $this->assertIsString($image);

        $delete = $this->actingAs($admin)->deleteJson("/api/v1/admin/products/{$product->id}/images", [
            'image' => $image,
        ]);

        $delete->assertStatus(200);
        $this->assertSame([], $delete->json('data.images'));
        $this->assertDatabaseHas('audit_logs', ['event' => 'product.image_deleted', 'entity' => 'product']);
    }

    public function test_admin_can_update_stock_and_list_low_stock(): void
    {
        $admin = User::factory()->admin()->create();
        $product = $this->makeProduct();
        $low = $this->makeVariant($product, ['sku' => 'LOW-1', 'stock' => 2]);
        $ok = $this->makeVariant($product, ['sku' => 'OK-1', 'stock' => 20]);

        $update = $this->actingAs($admin)->patchJson("/api/v1/admin/stock/{$low->id}", ['stock' => 1]);
        $update->assertStatus(200)->assertJsonPath('data.stock', 1);

        $list = $this->actingAs($admin)->getJson('/api/v1/admin/stock/low?threshold=5');
        $list->assertStatus(200);
        $skus = collect($list->json('data'))->pluck('sku')->all();
        $this->assertContains('LOW-1', $skus);
        $this->assertNotContains('OK-1', $skus);
    }

    public function test_admin_dashboard_returns_counts_sales_total_and_low_stock(): void
    {
        $admin = User::factory()->admin()->create();
        $product = $this->makeProduct();
        $this->makeVariant($product, ['sku' => 'LOW-1', 'stock' => 2]);
        $this->makeVariant($product, ['sku' => 'OK-1', 'stock' => 20]);

        $this->makeOrder(['status' => Order::STATUS_PAID, 'totals' => ['subtotal_minor' => 5000, 'total_minor' => 5000, 'currency' => 'LKR']]);
        $this->makeOrder(['status' => Order::STATUS_DELIVERED, 'totals' => ['subtotal_minor' => 7000, 'total_minor' => 7000, 'currency' => 'LKR']]);
        $this->makeOrder(['status' => Order::STATUS_CANCELLED, 'totals' => ['subtotal_minor' => 9000, 'total_minor' => 9000, 'currency' => 'LKR']]);

        $response = $this->actingAs($admin)->getJson('/api/v1/admin/dashboard?threshold=5');

        $response->assertStatus(200)
            ->assertJsonPath('data.order_count', 3)
            ->assertJsonPath('data.sales_total_minor', 12000)
            ->assertJsonPath('data.sales_currency', 'LKR')
            ->assertJsonPath('data.low_stock_threshold', 5);

        $skus = collect($response->json('data.low_stock'))->pluck('sku')->all();
        $this->assertContains('LOW-1', $skus);
        $this->assertNotContains('OK-1', $skus);
    }

    public function test_admin_can_update_order_status_with_valid_transitions_only(): void
    {
        $admin = User::factory()->admin()->create();
        $order = $this->makeOrder(['status' => Order::STATUS_PENDING]);

        $invalid = $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_SHIPPED]);
        $invalid->assertStatus(422);

        $valid = $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_PAID]);
        $valid->assertStatus(200)->assertJsonPath('data.status', Order::STATUS_PAID);

        $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_PACKED])->assertStatus(200);
        $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_SHIPPED])->assertStatus(200);
        $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_DELIVERED])->assertStatus(200);

        $terminal = $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_REFUNDED]);
        $terminal->assertStatus(422);
    }

    public function test_admin_actions_are_audited(): void
    {
        $admin = User::factory()->admin()->create();
        $product = $this->makeProduct();

        $this->actingAs($admin)->patchJson("/api/v1/admin/products/{$product->id}", ['status' => 'draft'])->assertStatus(200);

        $logs = $this->actingAs($admin)->getJson('/api/v1/admin/audit-logs');
        $logs->assertStatus(200);
        $this->assertGreaterThan(0, count($logs->json('data')));

        $this->assertNotSame(0, AuditLog::query()->count());
    }

    public function test_admin_mutations_create_audit_log_entries(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();

        $createProduct = $this->actingAs($admin)->postJson('/api/v1/admin/products', [
            'name' => 'Audit Product',
            'slug' => 'audit-product',
            'description' => 'desc',
            'gender' => 'women',
            'category' => 'tops',
            'drop' => '001-first-light',
            'status' => 'draft',
        ])->assertStatus(201);
        $productId = Product::query()->where('slug', 'audit-product')->value('id');

        $this->actingAs($admin)->patchJson("/api/v1/admin/products/{$productId}", ['status' => 'published'])->assertStatus(200);
        $upload = $this->actingAs($admin)->postJson("/api/v1/admin/products/{$productId}/images", [
            'image' => UploadedFile::fake()->createWithContent(
                'hero.png',
                base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')
            ),
        ])->assertStatus(201);
        $image = $upload->json('data.images.0');
        $this->actingAs($admin)->deleteJson("/api/v1/admin/products/{$productId}/images", ['image' => $image])->assertStatus(200);

        $createVariant = $this->actingAs($admin)->postJson('/api/v1/admin/variants', [
            'product_id' => (string) $productId,
            'sku' => 'AUDIT-SKU-1',
            'size' => 'M',
            'color' => 'ivory',
            'price_minor' => 5000,
            'stock' => 10,
        ])->assertStatus(201);
        $variantId = Variant::query()->where('sku', 'AUDIT-SKU-1')->value('id');

        $this->actingAs($admin)->patchJson("/api/v1/admin/variants/{$variantId}", ['stock' => 9])->assertStatus(200);
        $this->actingAs($admin)->patchJson("/api/v1/admin/stock/{$variantId}", ['stock' => 8])->assertStatus(200);

        $order = $this->makeOrder(['status' => Order::STATUS_PENDING]);
        $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_PAID])->assertStatus(200);

        $this->actingAs($admin)->deleteJson("/api/v1/admin/variants/{$variantId}")->assertStatus(200);
        $this->actingAs($admin)->deleteJson("/api/v1/admin/products/{$productId}")->assertStatus(200);

        $events = AuditLog::query()->pluck('event')->all();
        foreach ([
            'product.created',
            'product.updated',
            'product.image_uploaded',
            'product.image_deleted',
            'variant.created',
            'variant.updated',
            'variant.stock_updated',
            'order.status_changed',
            'variant.deleted',
            'product.deleted',
        ] as $event) {
            $this->assertContains($event, $events);
        }
    }

    public function test_admin_make_command_creates_admin(): void
    {
        $code = Artisan::call('admin:make', [
            '--name' => 'Admin',
            '--email' => 'admin@example.com',
            '--password' => 'secret12345',
        ]);

        $this->assertSame(0, $code);
        $user = User::query()->where('email', 'admin@example.com')->first();
        $this->assertNotNull($user);
        $this->assertTrue((bool) $user->is_admin);
    }

    private function makeProduct(array $overrides = []): Product
    {
        return Product::query()->create(array_merge([
            'name' => 'Test Product',
            'slug' => 'test-product-'.uniqid(),
            'description' => 'desc',
            'gender' => 'women',
            'category' => 'tops',
            'drop' => '001-first-light',
            'images' => [],
            'fabric' => 'Cotton',
            'care' => 'Wash',
            'status' => 'published',
            'min_price_minor' => 0,
        ], $overrides));
    }

    private function makeVariant(Product $product, array $overrides = []): Variant
    {
        return Variant::query()->create(array_merge([
            'product_id' => (string) $product->id,
            'sku' => 'SKU-'.uniqid(),
            'size' => 'M',
            'color' => 'ivory',
            'price_minor' => 5000,
            'stock' => 10,
        ], $overrides));
    }

    private function makeOrder(array $overrides = []): Order
    {
        return Order::query()->create(array_merge([
            'number' => 'ORD-'.uniqid(),
            'user_id' => null,
            'items' => [],
            'totals' => ['subtotal_minor' => 5000, 'total_minor' => 5000, 'currency' => 'LKR'],
            'status' => Order::STATUS_PENDING,
            'address' => ['name' => 'Test'],
        ], $overrides));
    }
}
