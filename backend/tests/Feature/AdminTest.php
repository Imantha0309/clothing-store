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
use Illuminate\Support\Facades\Http;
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

        $product = Product::query()->where('slug', 'linen-shirt')->firstOrFail();

        $update = $this->actingAs($admin)->patchJson("/api/v1/admin/products/{$product->id}", [
            'status' => 'published',
            'name' => 'Linen Shirt Updated',
        ]);
        $update->assertStatus(200)->assertJsonPath('data.status', 'published')->assertJsonPath('data.name', 'Linen Shirt Updated');

        $this->actingAs($admin)->getJson('/api/v1/admin/products')->assertStatus(200);
        $this->actingAs($admin)->deleteJson("/api/v1/admin/products/{$product->id}")->assertStatus(200)->assertJson(['deleted' => true]);
    }

    public function test_admin_can_crud_variants_and_min_price_updates(): void
    {
        $admin = User::factory()->admin()->create();
        $product = $this->makeProduct();

        $this->actingAs($admin)->postJson('/api/v1/admin/variants', [
            'product_id' => (string) $product->id,
            'sku' => 'LINEN-S-IVORY',
            'size' => 'S',
            'color' => 'ivory',
            'price_minor' => 5000,
            'stock' => 10,
        ])->assertStatus(201);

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

        $this->actingAs($admin)->patchJson("/api/v1/admin/variants/{$variant->id}", ['price_minor' => 2000])->assertStatus(200);
        $product->refresh();
        $this->assertSame(2000, $product->min_price_minor);

        $this->actingAs($admin)->deleteJson("/api/v1/admin/variants/{$variant->id}")->assertStatus(200);
        $product->refresh();
        $this->assertSame(3000, $product->min_price_minor);
    }

    public function test_admin_can_upload_product_image_to_cloudinary_when_configured(): void
    {
        config(['services.cloudinary.url' => 'cloudinary://test-key:test-secret@demo-cloud']);

        Http::fake([
            'https://api.cloudinary.com/v1_1/demo-cloud/image/upload' => Http::response([
                'secure_url' => 'https://res.cloudinary.com/demo-cloud/image/upload/v1/clothing-store/products/hero.png',
                'public_id' => 'clothing-store/products/hero',
            ], 200),
        ]);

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
        $this->assertSame('https://res.cloudinary.com/demo-cloud/image/upload/v1/clothing-store/products/hero.png', $images[0]);

        Http::assertSent(function ($request) {
            $data = collect($request->data())->mapWithKeys(function ($part) {
                return [($part['name'] ?? '') => $part['contents'] ?? null];
            });

            return $request->url() === 'https://api.cloudinary.com/v1_1/demo-cloud/image/upload'
                && $data->get('api_key') === 'test-key'
                && $data->get('folder') === 'clothing-store/products'
                && $data->get('timestamp') !== null
                && is_string($data->get('signature'))
                && strlen((string) $data->get('signature')) === 40;
        });
    }

    public function test_upload_returns_clear_error_when_cloudinary_upload_fails(): void
    {
        config(['services.cloudinary.url' => 'cloudinary://test-key:test-secret@demo-cloud']);

        Http::fake([
            'https://api.cloudinary.com/v1_1/demo-cloud/image/upload' => Http::response(['error' => ['message' => 'nope']], 500),
        ]);

        $admin = User::factory()->admin()->create();
        $product = $this->makeProduct();

        $response = $this->actingAs($admin)->postJson("/api/v1/admin/products/{$product->id}/images", [
            'image' => UploadedFile::fake()->createWithContent(
                'hero.png',
                base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')
            ),
        ]);

        $response->assertStatus(502)->assertJsonPath('message', 'Image upload failed: image storage service could not store the image.');
        $this->assertStringNotContainsString('test-secret', (string) $response->getContent());
        $this->assertSame([], $product->fresh()->images ?? []);
    }

    public function test_upload_returns_clear_error_when_cloudinary_url_is_invalid(): void
    {
        config(['services.cloudinary.url' => 'cloudinary://demo-cloud']);

        $admin = User::factory()->admin()->create();
        $product = $this->makeProduct();

        $response = $this->actingAs($admin)->postJson("/api/v1/admin/products/{$product->id}/images", [
            'image' => UploadedFile::fake()->createWithContent(
                'hero.png',
                base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')
            ),
        ]);

        $response->assertStatus(503)->assertJsonPath('message', 'Image upload failed: image storage is not configured correctly.');
        $this->assertSame([], $product->fresh()->images ?? []);
    }

    public function test_admin_can_delete_cloudinary_product_image(): void
    {
        config(['services.cloudinary.url' => 'cloudinary://test-key:test-secret@demo-cloud']);

        Http::fake([
            'https://api.cloudinary.com/v1_1/demo-cloud/image/destroy' => Http::response(['result' => 'ok'], 200),
        ]);

        $admin = User::factory()->admin()->create();
        $image = 'https://res.cloudinary.com/demo-cloud/image/upload/v1710000000/clothing-store/products/hero.png';
        $product = $this->makeProduct(['images' => [$image]]);

        $response = $this->actingAs($admin)->deleteJson("/api/v1/admin/products/{$product->id}/images", [
            'image' => $image,
        ]);

        $response->assertStatus(200);
        $this->assertSame([], $response->json('data.images'));

        Http::assertSent(function ($request) {
            return $request->url() === 'https://api.cloudinary.com/v1_1/demo-cloud/image/destroy'
                && $request['api_key'] === 'test-key'
                && $request['public_id'] === 'clothing-store/products/hero'
                && isset($request['timestamp'])
                && isset($request['signature']);
        });
    }

    public function test_cloudinary_delete_failure_does_not_block_image_removal(): void
    {
        config(['services.cloudinary.url' => 'cloudinary://test-key:test-secret@demo-cloud']);

        Http::fake([
            'https://api.cloudinary.com/v1_1/demo-cloud/image/destroy' => Http::response(['error' => ['message' => 'nope']], 500),
        ]);

        $admin = User::factory()->admin()->create();
        $image = 'https://res.cloudinary.com/demo-cloud/image/upload/v1710000000/clothing-store/products/hero.png';
        $product = $this->makeProduct(['images' => [$image]]);

        $response = $this->actingAs($admin)->deleteJson("/api/v1/admin/products/{$product->id}/images", [
            'image' => $image,
        ]);

        $response->assertStatus(200);
        $this->assertSame([], $response->json('data.images'));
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
        $this->assertStringStartsWith('/storage/products/', $images[0]);
        $this->assertStringNotContainsString('http://localhost', $images[0]);
    }

    public function test_admin_can_update_stock_and_list_low_stock(): void
    {
        $admin = User::factory()->admin()->create();
        $product = $this->makeProduct();
        $low = $this->makeVariant($product, ['sku' => 'LOW-1', 'stock' => 2]);
        $this->makeVariant($product, ['sku' => 'OK-1', 'stock' => 20]);

        $this->actingAs($admin)->patchJson("/api/v1/admin/stock/{$low->id}", ['stock' => 1])->assertStatus(200)->assertJsonPath('data.stock', 1);
        $list = $this->actingAs($admin)->getJson('/api/v1/admin/stock/low?threshold=5')->assertStatus(200);
        $skus = collect($list->json('data'))->pluck('sku')->all();
        $this->assertContains('LOW-1', $skus);
        $this->assertNotContains('OK-1', $skus);
    }

    public function test_admin_can_update_order_status_with_valid_transitions_only(): void
    {
        $admin = User::factory()->admin()->create();
        $order = $this->makeOrder(['status' => Order::STATUS_PENDING]);

        $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_SHIPPED])->assertStatus(422);
        $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_PAID])->assertStatus(200)->assertJsonPath('data.status', Order::STATUS_PAID);
        $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_PACKED])->assertStatus(200);
        $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_SHIPPED])->assertStatus(200);
        $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_DELIVERED])->assertStatus(200);
        $this->actingAs($admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => Order::STATUS_REFUNDED])->assertStatus(422);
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
