<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Bson\ObjectId;
use MongoDB\Laravel\Eloquent\Model as Eloquent;

/**
 * @property string $event
 * @property string $entity
 * @property string|null $entity_id
 * @property array $data
 * @property-read ObjectId|string|null $id
 */
class AuditLog extends Eloquent
{
    use HasFactory;

    protected $connection = 'mongodb';

    protected $collection = 'audit_logs';

    protected $fillable = [
        'event',
        'entity',
        'entity_id',
        'data',
    ];

    protected $casts = [
        'data' => 'array',
    ];

    public static function record(string $event, string $entity, string|int|null $entityId, array $data = []): self
    {
        return self::query()->create([
            'event' => $event,
            'entity' => $entity,
            'entity_id' => $entityId !== null ? (string) $entityId : null,
            'data' => $data,
        ]);
    }
}
