<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\BSON\ObjectId;
use MongoDB\BSON\UTCDateTime;
use MongoDB\Laravel\Eloquent\Model as Eloquent;

/**
 * @property ObjectId|string|null $_id
 * @property string $order_id
 * @property string $provider
 * @property string|null $provider_ref
 * @property string $status
 * @property int $amount_minor
 * @property string $currency
 * @property array<string, mixed>|null $meta
 * @property UTCDateTime|\DateTimeInterface|string|null $created_at
 * @property UTCDateTime|\DateTimeInterface|string|null $updated_at
 */
class Payment extends Eloquent
{
    use HasFactory;

    protected $connection = 'mongodb';

    protected $collection = 'payments';

    protected $fillable = [
        'order_id',
        'provider',
        'provider_ref',
        'status',
        'amount_minor',
        'currency',
        'meta',
    ];

    protected $casts = [
        'amount_minor' => 'integer',
        'meta' => 'array',
    ];
}
