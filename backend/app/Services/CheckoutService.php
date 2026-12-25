<?php

namespace App\Services;

use App\Jobs\ReleaseOrderStock;
use App\Jobs\SendOrderConfirmation;
use App\Models\Cart;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Variant;
use App\Models\WebhookEvent;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use MongoDB\Laravel\Connection;

class CheckoutService
{
    public const SIMULATED_PROVIDERS = ['lankapay', 'visa_master', 'koko', 'cod'];

    public function checkout(Cart $cart, string $userId, array $address, string $provider, string $idempotencyKey, string $simulation = 'success'): array
    {
        $this->assertProviderAllowed($provider);

        $existing = Order::query()->where('user_id', $userId)->where('idempotency_key', $idempotencyKey)->first();
        if ($existing) {
            $payment = Payment::query()->where('order_id', (string) $existing->_id)->orderBy('created_at', 'desc')->first();

            return $this->payload($existing, $payment);
        }

        $items = $cart->items ?? [];
        if (count($items) === 0) {
            throw ValidationException::withMessages(['cart' => 'Cart is empty.']);
        }

        $reserved = [];
        $orderItems = [];
        $subtotal = 0;

        try {
            foreach ($items as $item) {
                $sku = (string) ($item['variant_sku'] ?? '');
                $qty = (int) ($item['qty'] ?? 0);
                $variant = Variant::query()->where('sku', $sku)->first();
                if (! $variant || $qty <= 0) {
                    throw ValidationException::withMessages(['cart' => 'Cart contains an invalid item.']);
                }

                // Atomic reservation: only decrement if enough stock.
                $updated = $this->mongo()->getCollection('variants')->updateOne(
                    ['sku' => $sku, 'stock' => ['$gte' => $qty]],
                    ['$inc' => ['stock' => -$qty]]
                );

                if ($updated->getModifiedCount() !== 1) {
                    throw ValidationException::withMessages(['cart' => 'One or more items are sold out.']);
                }

                $reserved[] = ['sku' => $sku, 'qty' => $qty];
                $price = (int) $variant->price_minor;
                $line = $price * $qty;
                $subtotal += $line;
                $orderItems[] = [
                    'product_id' => (string) ($item['product_id'] ?? ''),
                    'product_slug' => (string) ($item['product_slug'] ?? ''),
                    'variant_sku' => $sku,
                    'name' => (string) ($item['name'] ?? ''),
                    'size' => (string) ($item['size'] ?? ''),
                    'color' => (string) ($item['color'] ?? ''),
                    'qty' => $qty,
                    'price_minor' => $price,
                    'line_total_minor' => $line,
                ];
            }

            $total = $subtotal; // shipping/taxes handled later; server is source of truth
            $order = Order::query()->create([
                'number' => strtoupper(Str::random(10)),
                'user_id' => $userId,
                'items' => $orderItems,
                'totals' => [
                    'subtotal_minor' => $subtotal,
                    'shipping_minor' => 0,
                    'total_minor' => $total,
                    'currency' => 'LKR',
                ],
                'status' => Order::STATUS_PENDING,
                'address' => $address,
                'payment_status' => 'pending',
                'payment_provider' => $provider,
                'idempotency_key' => $idempotencyKey,
            ]);

            $payment = Payment::query()->create([
                'order_id' => (string) $order->_id,
                'provider' => $provider,
                'provider_ref' => 'sim_'.Str::uuid()->toString(),
                'status' => 'pending',
                'amount_minor' => $total,
                'currency' => 'LKR',
                'meta' => ['simulation' => $simulation, 'test_mode' => true],
            ]);

            // Simulate outcome
            $this->applySimulation($order, $payment, $simulation);

            // clear cart after successful reservation/order creation
            $cart->update(['items' => []]);

            return $this->payload($order->fresh(), $payment->fresh());
        } catch (\Throwable $e) {
            // compensate reserved stock
            foreach ($reserved as $r) {
                $this->mongo()->getCollection('variants')->updateOne(
                    ['sku' => $r['sku']],
                    ['$inc' => ['stock' => $r['qty']]]
                );
            }
            throw $e;
        }
    }

    public function handleWebhook(string $provider, string $eventId, string $signature, array $payload): array
    {
        $this->assertSignature($provider, $payload, $signature);

        $existing = WebhookEvent::query()->where('provider', $provider)->where('event_id', $eventId)->first();
        if ($existing) {
            return ['idempotent' => true];
        }

        try {
            WebhookEvent::query()->create([
                'provider' => $provider,
                'event_id' => $eventId,
                'payload' => $payload,
                'processed_at' => now(),
            ]);
        } catch (\Throwable $e) {
            // unique index race: treat as idempotent
            $again = WebhookEvent::query()->where('provider', $provider)->where('event_id', $eventId)->first();
            if ($again) {
                return ['idempotent' => true];
            }
            throw $e;
        }

        $providerRef = (string) ($payload['provider_ref'] ?? '');
        $status = (string) ($payload['status'] ?? '');
        $payment = Payment::query()->where('provider_ref', $providerRef)->where('provider', $provider)->first();
        if (! $payment) {
            throw ValidationException::withMessages(['provider_ref' => 'Payment not found.']);
        }

        $order = Order::query()->where('_id', $payment->order_id)->first();
        if (! $order) {
            throw ValidationException::withMessages(['order' => 'Order not found.']);
        }

        if ($status === 'succeeded') {
            $this->markPaid($order, $payment);
        } elseif (in_array($status, ['failed', 'timed_out'], true)) {
            $this->markFailed($order, $payment, $status);
        } else {
            throw ValidationException::withMessages(['status' => 'Invalid status.']);
        }

        return ['idempotent' => false, 'status' => $status];
    }

    public function applySimulation(Order $order, Payment $payment, string $simulation): void
    {
        if ($simulation === 'success') {
            $this->markPaid($order, $payment);

            return;
        }

        if ($simulation === 'failure') {
            $this->markFailed($order, $payment, 'failed');

            return;
        }

        if ($simulation === 'timeout') {
            $payment->update(['status' => 'timed_out']);
            $order->update(['payment_status' => 'timed_out']);
            ReleaseOrderStock::dispatch((string) $order->_id)->delay(now()->addMinutes(15));

            return;
        }

        throw ValidationException::withMessages(['simulation' => 'Invalid simulation outcome.']);
    }

    public function markPaid(Order $order, Payment $payment): void
    {
        if ($payment->status === 'succeeded' && $order->status === Order::STATUS_PAID) {
            return;
        }
        $payment->update(['status' => 'succeeded']);
        $order->update(['status' => Order::STATUS_PAID, 'payment_status' => 'succeeded']);
        SendOrderConfirmation::dispatch((string) $order->_id);
    }

    public function markFailed(Order $order, Payment $payment, string $status): void
    {
        if (in_array($payment->status, ['failed', 'timed_out'], true)) {
            return;
        }
        $payment->update(['status' => $status]);
        $order->update(['status' => Order::STATUS_CANCELLED, 'payment_status' => $status]);
        $this->releaseStock($order);
    }

    public function releaseStock(Order $order): void
    {
        foreach (($order->items ?? []) as $item) {
            $sku = (string) ($item['variant_sku'] ?? '');
            $qty = (int) ($item['qty'] ?? 0);
            if ($sku !== '' && $qty > 0) {
                $this->mongo()->getCollection('variants')->updateOne(
                    ['sku' => $sku],
                    ['$inc' => ['stock' => $qty]]
                );
            }
        }
    }

    public function assertProviderAllowed(string $provider): void
    {
        if (! in_array($provider, self::SIMULATED_PROVIDERS, true)) {
            throw ValidationException::withMessages(['provider' => 'Invalid payment provider.']);
        }
        if (app()->environment('production')) {
            throw ValidationException::withMessages(['provider' => 'Simulated payments are disabled in production.']);
        }
    }

    public function signPayload(string $provider, array $payload): string
    {
        $secret = (string) config('services.simulated_payments.secret', 'test-secret');

        return hash_hmac('sha256', $provider.'.'.json_encode($payload), $secret);
    }

    public function assertSignature(string $provider, array $payload, string $signature): void
    {
        $expected = $this->signPayload($provider, $payload);
        if (! hash_equals($expected, $signature)) {
            throw ValidationException::withMessages(['signature' => 'Invalid webhook signature.']);
        }
    }

    private function mongo(): Connection
    {
        $connection = DB::connection('mongodb');
        if (! $connection instanceof Connection) {
            throw new \RuntimeException('MongoDB connection required.');
        }

        return $connection;
    }

    private function payload(Order $order, ?Payment $payment): array
    {
        return [
            'order' => [
                'id' => (string) $order->_id,
                'number' => $order->number,
                'status' => $order->status,
                'payment_status' => $order->payment_status,
                'payment_provider' => $order->payment_provider,
                'totals' => $order->totals,
                'items' => $order->items,
            ],
            'payment' => $payment ? [
                'id' => (string) $payment->_id,
                'provider' => $payment->provider,
                'provider_ref' => $payment->provider_ref,
                'status' => $payment->status,
                'amount_minor' => $payment->amount_minor,
                'currency' => $payment->currency,
                'test_mode' => true,
            ] : null,
        ];
    }
}
