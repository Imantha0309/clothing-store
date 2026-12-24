<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class OrderConfirmed extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Order $order)
    {
    }

    public function build(): self
    {
        return $this->subject('Your Catseren order '.$this->order->number)
            ->html('<p>Thank you for your order.</p><p>Order: <strong>'.e($this->order->number).'</strong></p><p>Total: LKR '.number_format(((int) ($this->order->totals['total_minor'] ?? 0)) / 100, 2).'</p>');
    }
}
