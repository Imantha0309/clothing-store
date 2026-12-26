<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\AuditLog;
use App\Models\Product;
use App\Services\CloudinaryImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

class AdminProductController extends Controller
{
    public function __construct(private readonly CloudinaryImageService $cloudinary) {}

    public function index(Request $request): JsonResponse
    {
        $query = Product::query()->with('variants')->orderBy('name');

        $search = trim((string) $request->query('q', ''));
        if ($search !== '') {
            $query->where(function ($builder) use ($search): void {
                $builder->where('name', 'like', '%'.$search.'%')
                    ->orWhere('slug', 'like', '%'.$search.'%');
            });
        }

        $products = $query->get();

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

        AuditLog::record('product.created', 'product', (string) $product->id, ['after' => $product->toArray()]);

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

        AuditLog::record('product.updated', 'product', (string) $product->id, [
            'before' => $before,
            'after' => $product->fresh()?->toArray(),
        ]);

        return response()->json(['data' => new ProductResource($product->fresh()->load('variants'))]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $before = $product->toArray();
        $product->delete();

        AuditLog::record('product.deleted', 'product', isset($before['id']) ? (string) $before['id'] : null, ['before' => $before]);

        return response()->json(['deleted' => true]);
    }

    public function uploadImage(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'image' => ['required', 'file', 'mimetypes:image/jpeg,image/png,image/webp', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        /** @var UploadedFile $file */
        $file = $validated['image'];

        try {
            if ($this->cloudinary->isEnabled()) {
                $upload = $this->cloudinary->upload($file);
                $url = $upload['url'];
            } else {
                $path = $file->store('products', 'public');
                $url = '/storage/'.ltrim($path, '/');
            }
        } catch (RuntimeException $exception) {
            $message = $exception->getMessage();
            Log::warning('Product image upload failed.', [
                'product_id' => (string) $product->id,
                'reason' => $message,
            ]);

            if ($message === 'Invalid CLOUDINARY_URL.' || $message === 'Cloudinary is not configured.') {
                return response()->json(['message' => 'Image upload failed: image storage is not configured correctly.'], 503);
            }

            return response()->json(['message' => 'Image upload failed: image storage service could not store the image.'], 502);
        } catch (Throwable $exception) {
            Log::warning('Product image upload failed.', [
                'product_id' => (string) $product->id,
                'exception' => $exception::class,
            ]);

            return response()->json(['message' => 'Image upload failed: image storage service is unavailable.'], 502);
        }

        $images = $product->images ?? [];
        $images[] = $url;
        $product->update(['images' => $images]);

        AuditLog::record('product.image_uploaded', 'product', (string) $product->id, ['image' => $url]);

        return response()->json(['data' => new ProductResource($product->fresh())], 201);
    }

    public function destroyImage(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'image' => ['required', 'string', 'max:2048'],
        ]);

        $image = $validated['image'];
        $images = $product->images ?? [];

        if (! in_array($image, $images, true)) {
            return response()->json(['message' => 'Image not found on product.'], 404);
        }

        $remaining = array_values(array_filter($images, fn ($img) => $img !== $image));
        $product->update(['images' => $remaining]);

        $storagePath = $this->storagePathFromImage($image);
        if ($storagePath !== null) {
            Storage::disk('public')->delete($storagePath);
        } else {
            try {
                $this->cloudinary->deleteByUrl($image);
            } catch (Throwable $exception) {
                Log::warning('Cloudinary image delete failed.', [
                    'product_id' => (string) $product->id,
                    'exception' => $exception::class,
                ]);
            }
        }

        AuditLog::record('product.image_deleted', 'product', (string) $product->id, ['image' => $image]);

        return response()->json(['data' => new ProductResource($product->fresh())]);
    }

    private function storagePathFromImage(string $image): ?string
    {
        $storagePrefix = '/storage/';
        $path = $image;

        if (str_starts_with($image, 'http://') || str_starts_with($image, 'https://')) {
            $parsedPath = parse_url($image, PHP_URL_PATH);
            if (! is_string($parsedPath) || $parsedPath === '') {
                return null;
            }
            $path = $parsedPath;
        }

        if (! str_starts_with($path, $storagePrefix)) {
            return null;
        }

        $relativePath = ltrim(substr($path, strlen($storagePrefix)), '/');

        return $relativePath !== '' ? $relativePath : null;
    }
}
