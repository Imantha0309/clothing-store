<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Checkout\CheckoutRequest;
use App\Http\Requests\Checkout\WebhookRequest;
use App\Services\CartService;
use App\Services\CheckoutService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly CartService $cartService,
        private readonly CheckoutService $checkoutService,
    ) {
    }

    public function checkout(CheckoutRequest $request): JsonResponse
    {
        $user = $request->user();
        $cart = $this->cartService->getOrCreateForUser((string) $user->_id);
        // If the user cart is empty but a guest token exists, merge it.
        $guestToken = $this->cartService->resolveGuestToken($request->header('X-Cart-Token'));
        $guestCart = $this->cartService->getExisting($guestToken);
        if (count($cart->items ?? []) === 0 && $guestCart && count($guestCart->items ?? []) > 0) {
            $cart = $this->cartService->mergeGuestIntoUser($guestCart, $user);
        }

        $data = $request->validated();
        $result = $this->checkoutService->checkout(
            cart: $cart,
            userId: (string) $user->_id,
            address: $data['address'],
            provider: $data['provider'],
            idempotencyKey: $data['idempotency_key'],
            simulation: $data['simulation'] ?? 'success',
        );

        return response()->json(['data' => $result], 201);
    }

    public function webhook(WebhookRequest $request): JsonResponse
    {
        $signature = (string) $request->header('X-Webhook-Signature', '');
        $payload = $request->validated();
        $provider = $payload['provider'];

        $result = $this->checkoutService->handleWebhook(
            provider: $provider,
            eventId: $payload['event_id'],
            signature: $signature,
            payload: [
                'provider_ref' => $payload['provider_ref'],
                'status' => $payload['status'],
            ],
        );

        return response()->json(['data' => $result]);
    }

    public function simulate(Request $request): JsonResponse
    {
        // test helper endpoint to build a signed webhook payload for simulated providers
        $validated = $request->validate([
            'provider' => ['required', 'string', 'in:lankapay,visa_master,koko,cod'],
            'provider_ref' => ['required', 'string'],
            'status' => ['required', 'string', 'in:succeeded,failed,timed_out'],
            'event_id' => ['required', 'string'],
        ]);

        $this->checkoutService->assertProviderAllowed($validated['provider']);
        $payload = [
            'provider_ref' => $validated['provider_ref'],
            'status' => $validated['status'],
        ];
        $signature = $this->checkoutService->signPayload($validated['provider'], $payload);

        return response()->json(['data' => [
            'payload' => array_merge(['provider' => $validated['provider'], 'event_id' => $validated['event_id']], $payload),
            'signature' => $signature,
            'test_mode' => true,
        ]]);
    }
}
