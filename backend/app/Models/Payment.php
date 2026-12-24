<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model as Eloquent;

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
