<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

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
