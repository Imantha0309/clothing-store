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

        for ($i = 1; $i <= 24; $i++) {
            $genderIndex = ($i - 1) % 2;
            $categoryIndex = ($i - 1) % 5;
            $gender = $genders[$genderIndex];
            $category = $categories[$categoryIndex];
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
                    'fabric' => $fabrics[array_rand($fabrics)],
                    'care' => $cares[array_rand($cares)],
                    'status' => 'published',
                ]
            );

            $variantCount = rand(2, 4);
            $minPrice = 0;
            $firstVariant = true;
            $outOfStockPlaced = false;

            Variant::query()->where('product_id', (string) $product->_id)->delete();

            for ($v = 1; $v <= $variantCount; $v++) {
                $size = $sizes[array_rand($sizes)];
                $color = $colors[array_rand($colors)];
                $priceMinor = rand(2500, 15000);
                $stock = rand(0, 20);
                $paddedVariant = str_pad((string) $v, 2, '0', STR_PAD_LEFT);

                if ($stock === 0) {
                    $outOfStockPlaced = true;
                }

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

                if ($firstVariant || $priceMinor < $minPrice) {
                    $minPrice = $priceMinor;
                    $firstVariant = false;
                }
            }

            if (! $outOfStockPlaced && $i % 4 === 0) {
                Variant::query()->updateOrCreate(
                    ['sku' => strtoupper(Str::slug($product->slug)).'-OS-01'],
                    [
                        'product_id' => (string) $product->_id,
                        'size' => 'ONE',
                        'color' => 'obsidian',
                        'price_minor' => 9900,
                        'stock' => 0,
                    ]
                );
                if ($minPrice > 9900) {
                    $minPrice = 9900;
                }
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
