<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Bson\ObjectId;
use MongoDB\Laravel\Eloquent\Model as Eloquent;

/**
 * @property string $number
 * @property string|null $user_id
 * @property array $items
 * @property array $totals
 * @property string $status
 * @property array|null $address
 * @property-read ObjectId|string|null $id
 */
class Order extends Eloquent
{
    use HasFactory;

    public const STATUS_PENDING = 'pending';

    public const STATUS_PAID = 'paid';

    public const STATUS_PACKED = 'packed';

    public const STATUS_SHIPPED = 'shipped';

    public const STATUS_DELIVERED = 'delivered';

    public const STATUS_CANCELLED = 'cancelled';

    public const STATUS_REFUNDED = 'refunded';

    public const TRANSITIONS = [
        self::STATUS_PENDING => [self::STATUS_PAID, self::STATUS_CANCELLED, self::STATUS_REFUNDED],
        self::STATUS_PAID => [self::STATUS_PACKED],
        self::STATUS_PACKED => [self::STATUS_SHIPPED],
        self::STATUS_SHIPPED => [self::STATUS_DELIVERED],
        self::STATUS_DELIVERED => [],
        self::STATUS_CANCELLED => [],
        self::STATUS_REFUNDED => [],
    ];

    protected $connection = 'mongodb';

    protected $collection = 'orders';

    protected $fillable = [
        'number',
        'user_id',
        'items',
        'totals',
        'status',
        'address',
        'payment_status',
        'payment_provider',
        'idempotency_key',
    ];

    protected $casts = [
        'items' => 'array',
        'totals' => 'array',
        'address' => 'array',
    ];

    public function canTransitionTo(string $next): bool
    {
        $allowed = self::TRANSITIONS[$this->status] ?? [];

        return in_array($next, $allowed, true);
    }
}
