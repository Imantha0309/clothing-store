<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\VariantResource;
use App\Models\AuditLog;
use App\Models\Variant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminStockController extends Controller
{
    public function low(Request $request): JsonResponse
    {
        $threshold = (int) $request->integer('threshold', (int) config('catalog.low_stock_threshold', 5));
        $variants = Variant::query()->where('stock', '<=', $threshold)->orderBy('stock')->get();

        return response()->json([
            'data' => VariantResource::collection($variants),
            'threshold' => $threshold,
        ]);
    }

    public function update(Request $request, Variant $variant): JsonResponse
    {
        $validated = $request->validate([
            'stock' => ['required', 'integer', 'min:0'],
        ]);

        $before = $variant->stock;
        $variant->update(['stock' => $validated['stock']]);

        AuditLog::record('variant.stock_updated', 'variant', (string) $variant->_id, [
            'before_stock' => $before,
            'after_stock' => $variant->stock,
        ]);

        return response()->json(['data' => new VariantResource($variant->fresh())]);
    }
}
