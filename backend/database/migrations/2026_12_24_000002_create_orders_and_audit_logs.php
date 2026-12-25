<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use MongoDB\Laravel\Connection;

return new class extends Migration
{
    public function up(): void
    {
        $connection = DB::connection('mongodb');

        if (! $connection instanceof Connection) {
            throw new RuntimeException('Expected MongoDB connection.');
        }

        $mongo = $connection->getMongoDB();
        $existing = [];
        foreach (iterator_to_array($mongo->listCollections()) as $collectionInfo) {
            $existing[] = $collectionInfo->getName();
        }

        foreach (['orders', 'audit_logs'] as $name) {
            if (! in_array($name, $existing, true)) {
                $mongo->createCollection($name);
            }
        }

        $mongo->selectCollection('orders')->createIndex(['number' => 1], ['unique' => true, 'sparse' => true]);
        $mongo->selectCollection('orders')->createIndex(['user_id' => 1]);
        $mongo->selectCollection('audit_logs')->createIndex(['entity' => 1, 'entity_id' => 1]);
        $mongo->selectCollection('audit_logs')->createIndex(['created_at' => -1]);
    }

    public function down(): void
    {
        $connection = DB::connection('mongodb');

        if (! $connection instanceof Connection) {
            throw new RuntimeException('Expected MongoDB connection.');
        }

        $mongo = $connection->getMongoDB();
        foreach (['orders', 'audit_logs'] as $name) {
            $mongo->selectCollection($name)->drop();
        }
    }
};
