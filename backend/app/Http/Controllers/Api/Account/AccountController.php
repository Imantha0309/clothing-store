<?php

namespace App\Http\Controllers\Api\Account;

use App\Http\Controllers\Controller;
use App\Http\Requests\Account\StoreAddressRequest;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AccountController extends Controller
{
    public function orders(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user instanceof User) {
            abort(401);
        }

        $orders = Order::query()
            ->where('user_id', (string) $user->_id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'data' => $orders->map(fn (Order $order) => $this->orderPayload($order))->values(),
        ]);
    }

    public function showOrder(Request $request, string $order): JsonResponse
    {
        $user = $request->user();
        if (! $user instanceof User) {
            abort(401);
        }

        $found = Order::query()
            ->where('_id', $order)
            ->where('user_id', (string) $user->_id)
            ->first();

        if (! $found) {
            return response()->json(['message' => 'Order not found.'], 404);
        }

        return response()->json(['data' => $this->orderPayload($found)]);
    }

    public function listAddresses(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user instanceof User) {
            abort(401);
        }

        return response()->json(['data' => $user->addresses ?? []]);
    }

    public function storeAddress(StoreAddressRequest $request): JsonResponse
    {
        $user = $request->user();
        if (! $user instanceof User) {
            abort(401);
        }
        $addresses = $user->addresses ?? [];
        $address = array_merge($request->validated(), ['id' => (string) Str::uuid()]);
        if (! empty($address['is_default'])) {
            foreach ($addresses as &$existing) {
                $existing['is_default'] = false;
            }
        }
        $addresses[] = $address;
        $user->addresses = array_values($addresses);
        $user->save();

        return response()->json(['data' => $user->addresses], 201);
    }

    public function updateAddress(StoreAddressRequest $request, string $addressId): JsonResponse
    {
        $user = $request->user();
        if (! $user instanceof User) {
            abort(401);
        }
        $addresses = $user->addresses ?? [];
        $found = false;
        foreach ($addresses as &$existing) {
            if (($existing['id'] ?? null) === $addressId) {
                $existing = array_merge($existing, $request->validated(), ['id' => $addressId]);
                $found = true;
            } elseif (! empty($request->validated('is_default'))) {
                $existing['is_default'] = false;
            }
        }
        unset($existing);

        if (! $found) {
            return response()->json(['message' => 'Address not found.'], 404);
        }

        $user->addresses = array_values($addresses);
        $user->save();

        return response()->json(['data' => $user->addresses]);
    }

    public function deleteAddress(Request $request, string $addressId): JsonResponse
    {
        $user = $request->user();
        if (! $user instanceof User) {
            abort(401);
        }
        $addresses = array_values(array_filter(
            $user->addresses ?? [],
            fn (array $a) => ($a['id'] ?? null) !== $addressId
        ));
        $user->addresses = $addresses;
        $user->save();

        return response()->json(['data' => $user->addresses]);
    }

    private function orderPayload(Order $order): array
    {
        $totals = $order->totals ?? [];

        return [
            'id' => (string) $order->_id,
            'number' => $order->number,
            'status' => $order->status,
            'items' => $order->items ?? [],
            'totals' => $totals,
            'total_minor' => $totals['total_minor'] ?? 0,
            'currency' => $totals['currency'] ?? 'LKR',
            'payment_status' => $order->payment_status ?? null,
            'payment_provider' => $order->payment_provider ?? null,
            'address' => $order->address,
            'created_at' => optional($order->created_at)->toISOString(),
        ];
    }
}
