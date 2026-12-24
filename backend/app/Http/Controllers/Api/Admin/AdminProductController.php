<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\AuditLog;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AdminProductController extends Controller
{
    public function index(): JsonResponse
    {
        $products = Product::query()->orderBy('name')->with('variants')->get();

        return response()->json([
            'data' => ProductResource::collection($products),
        ]);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['status'] = $data['status'] ?? 'draft';
        $data['images'] = $data['images'] ?? [];
        $data['min_price_minor'] = 0;

        $product = Product::query()->create($data);

        AuditLog::record('product.created', 'product', (string) $product->_id, ['after' => $product->toArray()]);

        return response()->json(['data' => new ProductResource($product)], 201);
    }

    public function show(Product $product): JsonResponse
    {
        return response()->json(['data' => new ProductResource($product->load('variants'))]);
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $before = $product->toArray();
        $product->fill($request->validated());
        $product->save();

        AuditLog::record('product.updated', 'product', (string) $product->_id, [
            'before' => $before,
            'after' => $product->fresh()?->toArray(),
        ]);

        return response()->json(['data' => new ProductResource($product->fresh()->load('variants'))]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $before = $product->toArray();
        $product->delete();

        AuditLog::record('product.deleted', 'product', isset($before['_id']) ? (string) $before['_id'] : null, ['before' => $before]);

        return response()->json(['deleted' => true]);
    }

    public function uploadImage(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'image' => ['required', 'file', 'image', 'max:5120'],
        ]);

        $path = $validated['image']->store('products', 'public');
        $url = Storage::disk('public')->url($path);

        $images = $product->images ?? [];
        $images[] = $url;
        $product->update(['images' => $images]);

        AuditLog::record('product.image_uploaded', 'product', (string) $product->_id, ['image' => $url]);

        return response()->json(['data' => new ProductResource($product->fresh())], 201);
    }
}
