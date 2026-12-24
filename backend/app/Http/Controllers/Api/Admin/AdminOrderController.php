<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Models\AuditLog;
use App\Models\Order;
use Illuminate\Http\JsonResponse;

class AdminOrderController extends Controller
{
    public function index(): JsonResponse
    {
        $orders = Order::query()->orderBy('created_at', 'desc')->get();

        return response()->json(['data' => $orders]);
    }

    public function show(Order $order): JsonResponse
    {
        return response()->json(['data' => $order]);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order): JsonResponse
    {
        $next = (string) $request->validated('status');

        if ($next === $order->status) {
            return response()->json(['data' => $order]);
        }

        if (! $order->canTransitionTo($next)) {
            return response()->json([
                'message' => "Invalid status transition from {$order->status} to {$next}.",
            ], 422);
        }

        $before = $order->status;
        $order->update(['status' => $next]);

        AuditLog::record('order.status_changed', 'order', (string) $order->_id, [
            'before_status' => $before,
            'after_status' => $next,
        ]);

        return response()->json(['data' => $order->fresh()]);
    }
}
