<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ListProductsRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(ListProductsRequest $request): JsonResponse
    {
        $filters = $request->filters();
        $sort = $request->sort();
        $page = $request->page();
        $limit = $request->limit();

        $query = Product::query()->where('status', 'published');

        if ($filters['gender']) {
            $query->where('gender', $filters['gender']);
        }
        if ($filters['category']) {
            $query->where('category', $filters['category']);
        }
        if ($filters['drop']) {
            $query->where('drop', $filters['drop']);
        }

        $variantFilters = [];
        if ($filters['size']) {
            $variantFilters['size'] = $filters['size'];
        }
        if ($filters['color']) {
            $variantFilters['color'] = $filters['color'];
        }

        if ($filters['min_price'] !== null || $filters['max_price'] !== null || ! empty($variantFilters)) {
            $query->where(function ($q) use ($variantFilters, $filters) {
                $q->whereHas('variants', function ($variantQuery) use ($variantFilters, $filters) {
                    foreach ($variantFilters as $field => $value) {
                        $variantQuery->where($field, $value);
                    }
                    if ($filters['min_price'] !== null) {
                        $variantQuery->where('price_minor', '>=', $filters['min_price']);
                    }
                    if ($filters['max_price'] !== null) {
                        $variantQuery->where('price_minor', '<=', $filters['max_price']);
                    }
                });
            });
        }

        if ($sort) {
            $direction = 'asc';
            $field = $sort;
            if (Str::startsWith($sort, '-')) {
                $direction = 'desc';
                $field = Str::after($sort, '-');
            }

            if ($field === 'price') {
                $query->orderBy('min_price_minor', $direction);
            } else {
                $query->orderBy($field, $direction);
            }
        } else {
            $query->orderBy('name', 'asc');
        }

        $products = $query->skip(($page - 1) * $limit)->take($limit)->get();

        return response()->json([
            'data' => ProductResource::collection($products),
            'page' => $page,
            'limit' => $limit,
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $product = Product::query()
            ->published()
            ->where('slug', $slug)
            ->with('variants')
            ->first();

        if (! $product) {
            return response()->json([
                'message' => 'Product not found.',
            ], 404);
        }

        return response()->json([
            'data' => new ProductResource($product->load('variants')),
        ]);
    }
}
