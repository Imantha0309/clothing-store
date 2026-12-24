<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\Variant;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use MongoDB\Laravel\Connection;
use Tests\TestCase;

class ProductsTest extends TestCase
{
    private static bool $seeded = false;

    protected function setUp(): void
    {
        parent::setUp();

        if (self::$seeded) {
            return;
        }

        $connection = DB::connection('mongodb');

        if (! $connection instanceof Connection) {
            throw new \RuntimeException('Expected MongoDB connection.');
        }

        $mongo = $connection->getMongoDB();
        $mongo->selectCollection('products')->deleteMany([]);
        $mongo->selectCollection('variants')->deleteMany([]);

        $this->seedCatalog();
        self::$seeded = true;
    }

    protected function seedCatalog(): void
    {
        $genders = ['women', 'men'];
        $categories = ['tops', 'bottoms', 'dresses', 'outerwear', 'accessories'];
        $drop = '001-first-light';
        $colors = ['ivory', 'sand', 'gold', 'obsidian'];
        $sizes = ['XS', 'S', 'M', 'L', 'XL', 'ONE'];
        $fabrics = ['100% cotton', 'Cotton blend', 'Wool', 'Polyester', 'Linen', 'Silk'];
        $cares = ['Machine wash cold', 'Hand wash', 'Dry clean only', 'Machine wash warm'];

        for ($i = 1; $i <= 24; $i++) {
            $genderIndex = ($i - 1) % 2;
            $categoryIndex = ($i - 1) % 5;
            $gender = $genders[$genderIndex];
            $category = $categories[$categoryIndex];
            $paddedIndex = str_pad((string) $i, 3, '0', STR_PAD_LEFT);
            $slug = $gender.'-'.Str::slug($category).'-'.$paddedIndex;

            $product = Product::query()->create([
                'name' => ucfirst($gender).' '.ucfirst($category).' #'.$paddedIndex,
                'slug' => $slug,
                'description' => 'A stylish '.$category.' for '.$gender.', part of the '.$drop.' collection.',
                'gender' => $gender,
                'category' => $category,
                'drop' => $drop,
                'images' => ['/images/'.$gender.'-'.$category.'-'.$paddedIndex.'.jpg'],
                'fabric' => $fabrics[array_rand($fabrics)],
                'care' => $cares[array_rand($cares)],
                'status' => 'published',
            ]);

            $variantCount = rand(2, 4);
            $minPrice = 0;
            $firstVariant = true;

            for ($v = 1; $v <= $variantCount; $v++) {
                $size = $sizes[array_rand($sizes)];
                $color = $colors[array_rand($colors)];
                $priceMinor = rand(2500, 15000);
                $stock = rand(0, 20);
                $paddedVariant = str_pad((string) $v, 2, '0', STR_PAD_LEFT);

                Variant::query()->create([
                    'product_id' => (string) $product->_id,
                    'sku' => strtoupper(Str::slug($product->slug)).'-'.strtoupper($size).'-'.strtoupper(substr($color, 0, 3)).'-'.$paddedVariant,
                    'size' => $size,
                    'color' => $color,
                    'price_minor' => $priceMinor,
                    'stock' => $stock,
                ]);

                if ($firstVariant || $priceMinor < $minPrice) {
                    $minPrice = $priceMinor;
                    $firstVariant = false;
                }
            }

            if ($i % 4 === 0) {
                Variant::query()->create([
                    'product_id' => (string) $product->_id,
                    'sku' => strtoupper(Str::slug($product->slug)).'-OS-01',
                    'size' => 'ONE',
                    'color' => 'obsidian',
                    'price_minor' => 9900,
                    'stock' => 0,
                ]);
                $minPrice = min($minPrice, 9900);
            }

            $product->update(['min_price_minor' => $minPrice]);
        }

        // Seed 2 extra draft products (must stay hidden)
        foreach (['women', 'men'] as $gender) {
            $slug = $gender.'-draft-item';

            $draft = Product::query()->create([
                'name' => 'Draft '.ucfirst($gender).' Item',
                'slug' => $slug,
                'description' => 'This draft product should not be visible.',
                'gender' => $gender,
                'category' => 'tops',
                'drop' => $drop,
                'images' => [],
                'fabric' => '100% cotton',
                'care' => 'Machine wash cold',
                'status' => 'draft',
            ]);

            Variant::query()->create([
                'product_id' => (string) $draft->_id,
                'sku' => strtoupper(Str::slug($draft->slug)).'-DRAFT',
                'size' => 'M',
                'color' => 'ivory',
                'price_minor' => 5000,
                'stock' => 10,
            ]);
        }
    }

    public function test_list_returns_only_published_products(): void
    {
        $response = $this->getJson('/api/v1/products?limit=100');

        $response->assertStatus(200);

        $slugs = collect($response->json('data'))->pluck('slug');

        $this->assertCount(24, $response->json('data'));
        $this->assertFalse($slugs->contains('women-draft-item'));
        $this->assertFalse($slugs->contains('men-draft-item'));
    }

    public function test_list_all_products_have_drop_001_first_light(): void
    {
        $response = $this->getJson('/api/v1/products');

        $response->assertStatus(200);

        foreach ($response->json('data') as $product) {
            $this->assertSame('001-first-light', $product['drop']);
        }
    }

    public function test_filter_by_gender(): void
    {
        $response = $this->getJson('/api/v1/products?gender=women');

        $response->assertStatus(200);

        foreach ($response->json('data') as $product) {
            $this->assertSame('women', $product['gender']);
        }
        $this->assertCount(12, $response->json('data'));
    }

    public function test_filter_by_category(): void
    {
        $response = $this->getJson('/api/v1/products?category=tops');

        $response->assertStatus(200);

        foreach ($response->json('data') as $product) {
            $this->assertSame('tops', $product['category']);
        }
    }

    public function test_filter_by_size_matches_same_variant(): void
    {
        $response = $this->getJson('/api/v1/products?size=M&limit=100');

        $response->assertStatus(200);

        $products = $response->json('data');
        $this->assertGreaterThan(0, count($products));

        $matchingProductIds = Variant::query()
            ->where('size', 'M')
            ->pluck('product_id')
            ->unique()
            ->all();
        $expectedCount = Product::query()
            ->where('status', 'published')
            ->get()
            ->filter(fn (Product $product) => in_array((string) $product->_id, $matchingProductIds, true))
            ->count();

        $this->assertCount($expectedCount, $products);

        foreach ($products as $product) {
            $dbProduct = Product::query()->where('slug', $product['slug'])->first();
            $variants = Variant::query()->where('product_id', $dbProduct->_id)->get();
            $this->assertContains('M', $variants->pluck('size')->all());
        }
    }

    public function test_filter_by_color(): void
    {
        $response = $this->getJson('/api/v1/products?color=ivory');

        $response->assertStatus(200);

        $data = $response->json('data');
        $this->assertGreaterThan(0, count($data));
    }

    public function test_filter_by_price_range(): void
    {
        $response = $this->getJson('/api/v1/products?min_price=1000&max_price=5000');

        $response->assertStatus(200);

        foreach ($response->json('data') as $product) {
            $this->assertGreaterThanOrEqual(1000, $product['min_price_minor']);
            $this->assertLessThanOrEqual(5000, $product['min_price_minor']);
        }
    }

    public function test_sort_by_name_descending(): void
    {
        $response = $this->getJson('/api/v1/products?sort=-name');

        $response->assertStatus(200);

        $names = collect($response->json('data'))->pluck('name');
        $this->assertSame($names->sortDesc()->values()->all(), $names->values()->all());
    }

    public function test_sort_by_price(): void
    {
        $response = $this->getJson('/api/v1/products?sort=price');

        $response->assertStatus(200);

        $prices = collect($response->json('data'))->pluck('min_price_minor');
        $this->assertSame($prices->sort()->values()->all(), $prices->values()->all());
    }

    public function test_pagination(): void
    {
        $response = $this->getJson('/api/v1/products?limit=10&page=1');

        $response->assertStatus(200);

        $this->assertSame(10, count($response->json('data')));
        $this->assertSame(1, $response->json('page'));
        $this->assertSame(10, $response->json('limit'));
    }

    public function test_show_by_slug_returns_product_with_variants(): void
    {
        $product = Product::query()->published()->first();

        $response = $this->getJson('/api/v1/products/'.$product->slug);

        $response->assertStatus(200);

        $data = $response->json('data');
        $this->assertSame($product->slug, $data['slug']);
        $this->assertArrayHasKey('variants', $data);
        $this->assertIsArray($data['variants']);
    }

    public function test_show_draft_returns_404(): void
    {
        $response = $this->getJson('/api/v1/products/women-draft-item');

        $response->assertStatus(404);
    }

    public function test_show_unknown_slug_returns_404(): void
    {
        $response = $this->getJson('/api/v1/products/does-not-exist');

        $response->assertStatus(404);
    }

    public function test_gender_operator_injection_returns_422(): void
    {
        $response = $this->getJson('/api/v1/products?gender[$ne]=x');

        $response->assertStatus(422);
    }

    public function test_invalid_gender_returns_422(): void
    {
        $response = $this->getJson('/api/v1/products?gender=invalid');

        $response->assertStatus(422);
    }

    public function test_invalid_size_returns_422(): void
    {
        $response = $this->getJson('/api/v1/products?size=invalid');

        $response->assertStatus(422);
    }

    public function test_size_color_and_price_must_match_the_same_variant(): void
    {
        $product = Product::query()->create([
            'name' => 'Same Variant Check',
            'slug' => 'same-variant-check',
            'description' => 'Test product with distinct variants.',
            'gender' => 'women',
            'category' => 'tops',
            'drop' => '001-first-light',
            'images' => [],
            'fabric' => '100% cotton',
            'care' => 'Machine wash cold',
            'status' => 'published',
        ]);

        Variant::query()->create([
            'product_id' => (string) $product->_id,
            'sku' => 'SAME-VARIANT-CHECK-M-IVO',
            'size' => 'M',
            'color' => 'ivory',
            'price_minor' => 1000,
            'stock' => 5,
        ]);

        Variant::query()->create([
            'product_id' => (string) $product->_id,
            'sku' => 'SAME-VARIANT-CHECK-L-OBS',
            'size' => 'L',
            'color' => 'obsidian',
            'price_minor' => 9000,
            'stock' => 5,
        ]);

        // Cross-combined filters must not match because no single variant satisfies all.
        $sizeColor = $this->getJson('/api/v1/products?size=M&color=obsidian&limit=100');
        $sizeColor->assertStatus(200);
        $this->assertNotContains('same-variant-check', collect($sizeColor->json('data'))->pluck('slug')->all());

        $sizePrice = $this->getJson('/api/v1/products?size=M&min_price=9000&limit=100');
        $sizePrice->assertStatus(200);
        $this->assertNotContains('same-variant-check', collect($sizePrice->json('data'))->pluck('slug')->all());

        $colorPrice = $this->getJson('/api/v1/products?color=obsidian&max_price=5000&limit=100');
        $colorPrice->assertStatus(200);
        $this->assertNotContains('same-variant-check', collect($colorPrice->json('data'))->pluck('slug')->all());

        // A single matching variant returns the product.
        $matching = $this->getJson('/api/v1/products?size=L&color=obsidian&min_price=8000&max_price=10000&limit=100');
        $matching->assertStatus(200);
        $this->assertContains('same-variant-check', collect($matching->json('data'))->pluck('slug')->all());

        Variant::query()->where('product_id', (string) $product->_id)->delete();
        $product->delete();
    }
}
