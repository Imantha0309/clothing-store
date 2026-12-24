<?php

use App\Http\Controllers\Api\Admin\AdminAuditLogController;
use App\Http\Controllers\Api\Admin\AdminOrderController;
use App\Http\Controllers\Api\Admin\AdminProductController;
use App\Http\Controllers\Api\Admin\AdminStockController;
use App\Http\Controllers\Api\Admin\AdminVariantController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('/v1/health', HealthController::class);
Route::get('/v1/products', [ProductController::class, 'index']);
Route::get('/v1/products/{slug}', [ProductController::class, 'show']);

Route::prefix('/v1/admin')->middleware('admin')->group(function (): void {
    Route::get('/products', [AdminProductController::class, 'index']);
    Route::post('/products', [AdminProductController::class, 'store']);
    Route::get('/products/{product}', [AdminProductController::class, 'show']);
    Route::patch('/products/{product}', [AdminProductController::class, 'update']);
    Route::delete('/products/{product}', [AdminProductController::class, 'destroy']);
    Route::post('/products/{product}/images', [AdminProductController::class, 'uploadImage']);

    Route::get('/variants', [AdminVariantController::class, 'index']);
    Route::post('/variants', [AdminVariantController::class, 'store']);
    Route::get('/variants/{variant}', [AdminVariantController::class, 'show']);
    Route::patch('/variants/{variant}', [AdminVariantController::class, 'update']);
    Route::delete('/variants/{variant}', [AdminVariantController::class, 'destroy']);

    Route::get('/stock/low', [AdminStockController::class, 'low']);
    Route::patch('/stock/{variant}', [AdminStockController::class, 'update']);

    Route::get('/orders', [AdminOrderController::class, 'index']);
    Route::get('/orders/{order}', [AdminOrderController::class, 'show']);
    Route::patch('/orders/{order}/status', [AdminOrderController::class, 'updateStatus']);

    Route::get('/audit-logs', [AdminAuditLogController::class, 'index']);
});
