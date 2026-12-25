<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model as Eloquent;

class WebhookEvent extends Eloquent
{
    use HasFactory;

    protected $connection = 'mongodb';

    protected $collection = 'webhook_events';

    protected $fillable = [
        'provider',
        'event_id',
        'payload',
        'processed_at',
    ];

    protected $casts = [
        'payload' => 'array',
        'processed_at' => 'datetime',
    ];
}
