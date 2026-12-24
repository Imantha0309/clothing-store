<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Bson\ObjectId;
use MongoDB\Bson\UTCDateTime;
use MongoDB\Laravel\Eloquent\Model as Eloquent;

/**
 * @property string $guest_token
 * @property array $items
 * @property UTCDateTime|\DateTimeInterface|null $expires_at
 * @property-read ObjectId|string|null $id
 */
class Cart extends Eloquent
{
    use HasFactory;

    protected $connection = 'mongodb';

    protected $collection = 'carts';

    protected $fillable = [
        'guest_token',
        'user_id',
        'items',
        'expires_at',
    ];

    protected $casts = [
        'items' => 'array',
        'expires_at' => 'datetime',
    ];
}
