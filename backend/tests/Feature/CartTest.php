<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\Product;
use App\Models\Variant;
use Illuminate\Support\Facades\DB;
use MongoDB\Laravel\Connection;
use Tests\TestCase;

class CartTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $connection = DB::connection('mongodb');
        if (! $connection instanceof Connection) {
            throw new \RuntimeException('Expected MongoDB connection.');
        }

        $mongo = $connection->getMongoDB();
        foreach (['products', 'variants', 'carts'] as $collection) {
            $mongo->selectCollection($collection)->deleteMany([]);
        }
    }

    public function test_guest_can_add_item_and_get_cart(): void
    {
        [$product, $variant] = $this->seedProduct();

        $res = $this->postJson('/api/v1/cart/items', [
            'product_slug' => $product->slug,
            'variant_sku' => $variant->sku,
            'qty' => 2,
        ], ['X-Cart-Token' => 'guest-1']);

        $res->assertStatus(201)
            ->assertJsonPath('data.items.0.variant_sku', $variant->sku)
            ->assertJsonPath('data.items.0.qty', 2)
            ->assertJsonPath('data.totals.subtotal_minor', 2 * $variant->price_minor)
            ->assertJsonPath('data.totals.currency', 'LKR');

        $get = $this->getJson('/api/v1/cart', ['X-Cart-Token' => 'guest-1']);
        $get->assertStatus(200)->assertJsonPath('data.totals.item_count', 2);
    }

    public function test_cart_qty_is_validated_against_stock(): void
    {
        [$product, $variant] = $this->seedProduct(['stock' => 1]);

        $res = $this->postJson('/api/v1/cart/items', [
            'product_slug' => $product->slug,
            'variant_sku' => $variant->sku,
            'qty' => 2,
        ], ['X-Cart-Token' => 'guest-2']);

        $res->assertStatus(422);
        $this->assertSame(0, Cart::query()->count() === 0 ? 0 : (int) collect(Cart::query()->first()->items ?? [])->sum('qty'));
    }

    public function test_guest_can_update_and_remove_item(): void
    {
        [$product, $variant] = $this->seedProduct();
        $this->postJson('/api/v1/cart/items', [
            'product_slug' => $product->slug,
            'variant_sku' => $variant->sku,
            'qty' => 1,
        ], ['X-Cart-Token' => 'guest-3'])->assertStatus(201);

        $update = $this->patchJson('/api/v1/cart/items/'.$variant->sku, ['qty' => 3], ['X-Cart-Token' => 'guest-3']);
        $update->assertStatus(200)->assertJsonPath('data.items.0.qty', 3);

        $del = $this->deleteJson('/api/v1/cart/items/'.$variant->sku, [], ['X-Cart-Token' => 'guest-3']);
        $del->assertStatus(200)->assertJsonPath('data.totals.item_count', 0);
    }

    private function seedProduct(array $variantOverrides = []): array
    {
        $product = Product::query()->create([
            'name' => 'Test Product',
            'slug' => 'test-product',
            'description' => 'desc',
            'gender' => 'women',
            'category' => 'tops',
            'drop' => '001-first-light',
            'images' => [],
            'fabric' => 'Cotton',
            'care' => 'Wash',
            'status' => 'published',
            'min_price_minor' => 50000,
        ]);

        $variant = Variant::query()->create(array_merge([
            'product_id' => (string) $product->_id,
            'sku' => 'TEST-SKU-1',
            'size' => 'M',
            'color' => 'ivory',
            'price_minor' => 50000,
            'stock' => 10,
        ], $variantOverrides));

        return [$product, $variant];
    }
}
