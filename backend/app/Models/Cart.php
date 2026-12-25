<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string $guest_token
 * @property array $items
 * @property \DateTimeInterface|\DateTime|null $expires_at
 * @property-read int|string|null $id
 */
class Cart extends Model
{
    use HasFactory;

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
