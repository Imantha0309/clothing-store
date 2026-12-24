<?php

namespace App\Console\Commands;

use App\Models\Product;
use App\Models\Variant;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class ProductSeedCommand extends Command
{
    protected $signature = 'products:seed';

    protected $description = 'Seed the catalog with sample products (idempotent)';

    public function handle(): int
    {
        $genders = ['women', 'men'];
        $categories = ['tops', 'bottoms', 'dresses', 'outerwear', 'accessories'];
        $drop = '001-first-light';
        $colors = ['ivory', 'sand', 'gold', 'obsidian'];
        $sizes = ['XS', 'S', 'M', 'L', 'XL', 'ONE'];
        $fabrics = ['100% cotton', 'Cotton blend', 'Wool', 'Polyester', 'Linen', 'Silk'];
        $cares = ['Machine wash cold', 'Hand wash', 'Dry clean only', 'Machine wash warm'];

        $menCategories = ['tops', 'bottoms', 'outerwear', 'accessories'];

        for ($i = 1; $i <= 24; $i++) {
            $gender = $i % 2 === 1 ? 'women' : 'men';
            $position = intdiv($i + 1, 2);
            $category = $gender === 'women'
                ? $categories[($position - 1) % count($categories)]
                : $menCategories[($position - 1) % count($menCategories)];
            $paddedIndex = str_pad((string) $i, 3, '0', STR_PAD_LEFT);
            $slug = $gender.'-'.Str::slug($category).'-'.$paddedIndex;

            $product = Product::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => ucfirst($gender).' '.ucfirst($category).' #'.$paddedIndex,
                    'description' => 'A stylish '.$category.' for '.$gender.', part of the '.$drop.' collection.',
                    'gender' => $gender,
                    'category' => $category,
                    'drop' => $drop,
                    'images' => ['/images/'.$gender.'-'.$category.'-'.$paddedIndex.'.jpg'],
                    'fabric' => $fabrics[($i - 1) % count($fabrics)],
                    'care' => $cares[($i - 1) % count($cares)],
                    'status' => 'published',
                ]
            );

            // Deterministic variant count (2-4) and attributes so tests are repeatable.
            $variantCount = 2 + ($i % 3);
            $minPrice = null;

            Variant::query()->where('product_id', (string) $product->_id)->delete();

            for ($v = 1; $v <= $variantCount; $v++) {
                $size = $sizes[($i + $v) % count($sizes)];
                $color = $colors[($i + 2 * $v) % count($colors)];
                // Realistic LKR prices: 2,500.00 to 25,000.00 (stored as integer cents).
                $priceMinor = 250000 + ((($i * 37 + $v * 53) % 226) * 10000);
                $isOutOfStock = $v === 1 && $i % 4 === 0;
                $stock = $isOutOfStock ? 0 : 1 + (($i * 3 + $v * 5) % 20);
                $paddedVariant = str_pad((string) $v, 2, '0', STR_PAD_LEFT);

                Variant::query()->updateOrCreate(
                    ['sku' => strtoupper(Str::slug($product->slug)).'-'.strtoupper($size).'-'.strtoupper(substr($color, 0, 3)).'-'.$paddedVariant],
                    [
                        'product_id' => (string) $product->_id,
                        'size' => $size,
                        'color' => $color,
                        'price_minor' => $priceMinor,
                        'stock' => $stock,
                    ]
                );

                $minPrice = $minPrice === null ? $priceMinor : min($minPrice, $priceMinor);
            }

            $product->update(['min_price_minor' => $minPrice]);
        }

        // Seed 2 extra draft products (must stay hidden)
        foreach (['women', 'men'] as $gender) {
            $slug = $gender.'-draft-item';

            $draft = Product::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => 'Draft '.ucfirst($gender).' Item',
                    'description' => 'This draft product should not be visible.',
                    'gender' => $gender,
                    'category' => 'tops',
                    'drop' => $drop,
                    'images' => [],
                    'fabric' => '100% cotton',
                    'care' => 'Machine wash cold',
                    'status' => 'draft',
                ]
            );

            Variant::query()->where('product_id', (string) $draft->_id)->delete();

            Variant::query()->updateOrCreate(
                ['sku' => strtoupper(Str::slug($draft->slug)).'-DRAFT'],
                [
                    'product_id' => (string) $draft->_id,
                    'size' => 'M',
                    'color' => 'ivory',
                    'price_minor' => 5000,
                    'stock' => 10,
                ]
            );
        }

        $this->info('Seeded 24 published products (all drop="001-first-light") plus 2 draft products.');

        return self::SUCCESS;
    }
}
