<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreVariantRequest;
use App\Http\Requests\Admin\UpdateVariantRequest;
use App\Http\Resources\VariantResource;
use App\Models\AuditLog;
use App\Models\Product;
use App\Models\Variant;
use Illuminate\Http\JsonResponse;

class AdminVariantController extends Controller
{
    public function index(): JsonResponse
    {
        $variants = Variant::query()->orderBy('sku')->get();

        return response()->json(['data' => VariantResource::collection($variants)]);
    }

    public function store(StoreVariantRequest $request): JsonResponse
    {
        $data = $request->validated();
        $variant = Variant::query()->create($data);

        $this->refreshProductMinPrice($variant->product_id);

        AuditLog::record('variant.created', 'variant', (string) $variant->_id, ['after' => $variant->toArray()]);

        return response()->json(['data' => new VariantResource($variant)], 201);
    }

    public function show(Variant $variant): JsonResponse
    {
        return response()->json(['data' => new VariantResource($variant)]);
    }

    public function update(UpdateVariantRequest $request, Variant $variant): JsonResponse
    {
        $before = $variant->toArray();
        $variant->fill($request->validated());
        $variant->save();

        $this->refreshProductMinPrice($variant->product_id);
        if (($before['product_id'] ?? null) !== $variant->product_id) {
            $this->refreshProductMinPrice($before['product_id'] ?? null);
        }

        AuditLog::record('variant.updated', 'variant', (string) $variant->_id, [
            'before' => $before,
            'after' => $variant->fresh()?->toArray(),
        ]);

        return response()->json(['data' => new VariantResource($variant->fresh())]);
    }

    public function destroy(Variant $variant): JsonResponse
    {
        $before = $variant->toArray();
        $productId = $variant->product_id;
        $variant->delete();

        $this->refreshProductMinPrice($productId);

        AuditLog::record('variant.deleted', 'variant', isset($before['_id']) ? (string) $before['_id'] : null, ['before' => $before]);

        return response()->json(['deleted' => true]);
    }

    private function refreshProductMinPrice(?string $productId): void
    {
        if (! $productId) {
            return;
        }

        $product = Product::query()->find($productId);
        $product?->refreshMinPriceMinor();
    }
}
