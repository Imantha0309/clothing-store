<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\VariantResource;
use App\Models\Order;
use App\Models\Variant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $threshold = (int) $request->integer('threshold', (int) config('catalog.low_stock_threshold', 5));

        $orderCount = Order::query()->count();

        $salesStatuses = [
            Order::STATUS_PAID,
            Order::STATUS_PACKED,
            Order::STATUS_SHIPPED,
            Order::STATUS_DELIVERED,
        ];

        $salesTotalMinor = (int) Order::query()
            ->whereIn('status', $salesStatuses)
            ->get(['totals'])
            ->sum(fn (Order $order) => (int) (($order->totals ?? [])['total_minor'] ?? 0));

        $lowStock = Variant::query()
            ->where('stock', '<=', $threshold)
            ->orderBy('stock')
            ->orderBy('sku')
            ->limit(20)
            ->get();

        return response()->json([
            'data' => [
                'order_count' => $orderCount,
                'sales_total_minor' => $salesTotalMinor,
                'sales_currency' => 'LKR',
                'sales_statuses' => $salesStatuses,
                'low_stock_threshold' => $threshold,
                'low_stock' => VariantResource::collection($lowStock),
            ],
        ]);
    }
}
