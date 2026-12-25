<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\Product;
use App\Models\User;
use App\Models\Variant;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CartService
{
    public function getOrCreate(string $guestToken): Cart
    {
        $cart = Cart::query()->where('guest_token', $guestToken)->first();
        if ($cart) {
            return $cart;
        }

        $cart = new Cart([
            'guest_token' => $guestToken,
            'expires_at' => now()->addDays(30),
        ]);
        $cart->save();

        return $cart->fresh();
    }

    public function getExisting(string $guestToken): ?Cart
    {
        return Cart::query()->where('guest_token', $guestToken)->first();
    }

    public function getOrCreateForUser(string $userId): Cart
    {
        $cart = Cart::query()->where('user_id', $userId)->first();
        if ($cart) {
            return $cart;
        }

        return Cart::query()->create([
            'user_id' => $userId,
            'items' => [],
            'expires_at' => now()->addDays(30),
        ]);
    }

    public function mergeGuestIntoUser(Cart $guestCart, User $user): Cart
    {
        $userCart = $this->getOrCreateForUser((string) $user->id);
        $items = $userCart->items ?? [];

        foreach (($guestCart->items ?? []) as $guestItem) {
            $found = false;
            foreach ($items as $index => $item) {
                if (($item['variant_sku'] ?? null) === ($guestItem['variant_sku'] ?? null)) {
                    $newQty = min(10, (int) ($item['qty'] ?? 0) + (int) ($guestItem['qty'] ?? 0));
                    $variant = Variant::query()->where('sku', $guestItem['variant_sku'])->first();
                    if ($variant) {
                        $this->assertStock($variant, $newQty);
                        $product = Product::query()->where('slug', $guestItem['product_slug'] ?? '')->first();
                        if ($product) {
                            $items[$index] = $this->hydrateItem($product, $variant, $newQty);
                        }
                    }
                    $found = true;
                    break;
                }
            }
            if (! $found) {
                $items[] = $guestItem;
            }
        }

        $userCart->update(['items' => array_values($items), 'expires_at' => now()->addDays(30)]);
        $guestCart->delete();

        return $userCart->fresh();
    }

    public function resolveGuestToken(?string $token): string
    {
        $token = is_string($token) ? trim($token) : '';
        if ($token === '' || strlen($token) > 120 || ! preg_match('/^[A-Za-z0-9\-]+$/', $token)) {
            return (string) Str::uuid();
        }

        return $token;
    }

    public function addItem(Cart $cart, string $productSlug, string $variantSku, int $qty): Cart
    {
        $product = Product::query()->where('slug', $productSlug)->where('status', 'published')->first();
        if (! $product) {
            throw ValidationException::withMessages(['product_slug' => 'Product not found.']);
        }

        $variant = Variant::query()->where('sku', $variantSku)->where('product_id', (string) $product->id)->first();
        if (! $variant) {
            throw ValidationException::withMessages(['variant_sku' => 'Variant not found.']);
        }

        $items = $cart->items ?? [];
        $found = false;
        foreach ($items as $index => $item) {
            if (($item['variant_sku'] ?? null) === $variantSku) {
                $newQty = (int) ($item['qty'] ?? 0) + $qty;
                $this->assertStock($variant, $newQty);
                $items[$index]['qty'] = $newQty;
                $items[$index] = $this->hydrateItem($product, $variant, $newQty);
                $found = true;
                break;
            }
        }

        if (! $found) {
            $this->assertStock($variant, $qty);
            $items[] = $this->hydrateItem($product, $variant, $qty);
        }

        $cart->update(['items' => array_values($items), 'expires_at' => now()->addDays(30)]);

        return $cart->fresh();
    }

    public function updateQty(Cart $cart, string $variantSku, int $qty): Cart
    {
        $items = $cart->items ?? [];
        $next = [];
        $found = false;

        foreach ($items as $item) {
            if (($item['variant_sku'] ?? null) !== $variantSku) {
                $next[] = $item;

                continue;
            }
            $found = true;
            if ($qty <= 0) {
                continue;
            }

            $variant = Variant::query()->where('sku', $variantSku)->first();
            if (! $variant) {
                throw ValidationException::withMessages(['variant_sku' => 'Variant not found.']);
            }
            $this->assertStock($variant, $qty);
            $product = Product::query()->where('slug', $item['product_slug'] ?? '')->first();
            if (! $product) {
                throw ValidationException::withMessages(['product_slug' => 'Product not found.']);
            }
            $next[] = $this->hydrateItem($product, $variant, $qty);
        }

        if (! $found) {
            throw ValidationException::withMessages(['variant_sku' => 'Item not found in cart.']);
        }

        $cart->update(['items' => $next, 'expires_at' => now()->addDays(30)]);

        return $cart->fresh();
    }

    public function removeItem(Cart $cart, string $variantSku): Cart
    {
        $items = array_values(array_filter(
            $cart->items ?? [],
            fn (array $item) => ($item['variant_sku'] ?? null) !== $variantSku
        ));
        $cart->update(['items' => $items, 'expires_at' => now()->addDays(30)]);

        return $cart->fresh();
    }

    public function clear(Cart $cart): Cart
    {
        $cart->update(['items' => [], 'expires_at' => now()->addDays(30)]);

        return $cart->fresh();
    }

    public function payload(Cart $cart): array
    {
        $items = [];
        $subtotal = 0;

        foreach (($cart->items ?? []) as $item) {
            $qty = (int) ($item['qty'] ?? 0);
            $price = (int) ($item['price_minor'] ?? 0);
            $lineTotal = $qty * $price;
            $subtotal += $lineTotal;
            $items[] = [
                'product_slug' => $item['product_slug'] ?? null,
                'variant_sku' => $item['variant_sku'] ?? null,
                'name' => $item['name'] ?? null,
                'image' => $item['image'] ?? null,
                'size' => $item['size'] ?? null,
                'color' => $item['color'] ?? null,
                'qty' => $qty,
                'price_minor' => $price,
                'line_total_minor' => $lineTotal,
            ];
        }

        return [
            'guest_token' => $cart->guest_token,
            'items' => $items,
            'totals' => [
                'subtotal_minor' => $subtotal,
                'shipping_minor' => 0,
                'total_minor' => $subtotal,
                'currency' => 'LKR',
                'item_count' => array_sum(array_map(fn (array $i) => (int) $i['qty'], $items)),
            ],
        ];
    }

    private function hydrateItem(Product $product, Variant $variant, int $qty): array
    {
        return [
            'product_id' => (string) $product->id,
            'product_slug' => $product->slug,
            'variant_sku' => $variant->sku,
            'name' => $product->name,
            'image' => $product->images[0] ?? null,
            'size' => $variant->size,
            'color' => $variant->color,
            'qty' => $qty,
            'price_minor' => (int) $variant->price_minor,
        ];
    }

    private function assertStock(Variant $variant, int $qty): void
    {
        if ($qty > (int) $variant->stock) {
            throw ValidationException::withMessages([
                'qty' => 'Requested quantity exceeds available stock.',
            ]);
        }
    }
}
