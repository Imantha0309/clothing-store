<?php

namespace App\Jobs;

use App\Mail\OrderConfirmed;
use App\Models\Order;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;

class SendOrderConfirmation implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(public string $orderId)
    {
    }

    public function handle(): void
    {
        $order = Order::query()->where('_id', $this->orderId)->first();
        if (! $order) {
            return;
        }
        $user = User::query()->where('_id', $order->user_id)->first();
        if (! $user || ! $user->email) {
            return;
        }

        Mail::to($user->email)->send(new OrderConfirmed($order));
    }
}
