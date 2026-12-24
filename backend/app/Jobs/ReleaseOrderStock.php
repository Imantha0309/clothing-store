<?php

namespace App\Jobs;

use App\Models\Order;
use App\Services\CheckoutService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class ReleaseOrderStock implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(public string $orderId)
    {
    }

    public function handle(CheckoutService $checkoutService): void
    {
        $order = Order::query()->where('_id', $this->orderId)->first();
        if (! $order) {
            return;
        }

        // Only release if still pending/timed out and not paid.
        if ($order->status === Order::STATUS_PENDING && in_array($order->payment_status, ['timed_out', 'pending'], true)) {
            $order->update(['status' => Order::STATUS_CANCELLED, 'payment_status' => 'timed_out']);
            $checkoutService->releaseStock($order);
        }
    }
}
