<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cart\AddCartItemRequest;
use App\Http\Requests\Cart\UpdateCartItemRequest;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function __construct(private readonly CartService $cartService) {}

    public function show(Request $request): JsonResponse
    {
        [$cart, $token] = $this->resolveCart($request);

        return $this->response($cart, $token);
    }

    public function store(AddCartItemRequest $request): JsonResponse
    {
        [$cart, $token] = $this->resolveCart($request);
        $cart = $this->cartService->addItem(
            $cart,
            (string) $request->validated('product_slug'),
            (string) $request->validated('variant_sku'),
            (int) $request->validated('qty'),
        );

        return $this->response($cart, $token, 201);
    }

    public function update(UpdateCartItemRequest $request, string $variantSku): JsonResponse
    {
        [$cart, $token] = $this->resolveCart($request);
        $cart = $this->cartService->updateQty($cart, $variantSku, (int) $request->validated('qty'));

        return $this->response($cart, $token);
    }

    public function destroy(Request $request, string $variantSku): JsonResponse
    {
        [$cart, $token] = $this->resolveCart($request);
        $cart = $this->cartService->removeItem($cart, $variantSku);

        return $this->response($cart, $token);
    }

    public function clear(Request $request): JsonResponse
    {
        [$cart, $token] = $this->resolveCart($request);
        $cart = $this->cartService->clear($cart);

        return $this->response($cart, $token);
    }

    private function resolveCart(Request $request): array
    {
        $token = $this->cartService->resolveGuestToken($request->header('X-Cart-Token'));
        $cart = $this->cartService->getOrCreate($token);

        return [$cart, $token];
    }

    private function response($cart, string $token, int $status = 200): JsonResponse
    {
        return response()->json([
            'data' => $this->cartService->payload($cart),
        ], $status)->header('X-Cart-Token', $token);
    }
}
