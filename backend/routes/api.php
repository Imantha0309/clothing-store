<?php

use App\Http\Controllers\Api\Account\AccountController;
use App\Http\Controllers\Api\Admin\AdminAuditLogController;
use App\Http\Controllers\Api\Admin\AdminDashboardController;
use App\Http\Controllers\Api\Admin\AdminOrderController;
use App\Http\Controllers\Api\Admin\AdminProductController;
use App\Http\Controllers\Api\Admin\AdminStockController;
use App\Http\Controllers\Api\Admin\AdminVariantController;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\CheckoutController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('/v1/health', HealthController::class);
Route::get('/v1/products', [ProductController::class, 'index']);
Route::get('/v1/products/{slug}', [ProductController::class, 'show']);

Route::get('/v1/cart', [CartController::class, 'show']);
Route::post('/v1/cart/items', [CartController::class, 'store']);
Route::patch('/v1/cart/items/{variantSku}', [CartController::class, 'update']);
Route::delete('/v1/cart/items/{variantSku}', [CartController::class, 'destroy']);
Route::delete('/v1/cart', [CartController::class, 'clear']);

Route::post('/v1/auth/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/v1/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/v1/auth/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:5,1');
Route::post('/v1/auth/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/v1/auth/logout', [AuthController::class, 'logout']);
    Route::get('/v1/me', [AuthController::class, 'me']);
    Route::get('/v1/me/orders', [AccountController::class, 'orders']);
    Route::get('/v1/me/orders/{order}', [AccountController::class, 'showOrder']);
    Route::get('/v1/me/addresses', [AccountController::class, 'listAddresses']);
    Route::post('/v1/me/addresses', [AccountController::class, 'storeAddress']);
    Route::patch('/v1/me/addresses/{addressId}', [AccountController::class, 'updateAddress']);
    Route::delete('/v1/me/addresses/{addressId}', [AccountController::class, 'deleteAddress']);
    Route::post('/v1/checkout', [CheckoutController::class, 'checkout'])->middleware('throttle:20,1');
    Route::post('/v1/checkout/simulate', [CheckoutController::class, 'simulate']);
});

Route::post('/v1/webhooks/simulated', [CheckoutController::class, 'webhook']);

Route::prefix('/v1/admin')->middleware(['auth:sanctum', 'admin'])->group(function (): void {
    Route::get('/dashboard', AdminDashboardController::class);
    Route::get('/products', [AdminProductController::class, 'index']);
    Route::post('/products', [AdminProductController::class, 'store']);
    Route::get('/products/{product}', [AdminProductController::class, 'show']);
    Route::patch('/products/{product}', [AdminProductController::class, 'update']);
    Route::delete('/products/{product}', [AdminProductController::class, 'destroy']);
    Route::post('/products/{product}/images', [AdminProductController::class, 'uploadImage']);
    Route::delete('/products/{product}/images', [AdminProductController::class, 'destroyImage']);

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

