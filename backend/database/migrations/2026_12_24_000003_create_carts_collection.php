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

        if (! in_array('carts', $existing, true)) {
            $mongo->createCollection('carts');
        }

        $collection = $mongo->selectCollection('carts');
        $collection->createIndex(['guest_token' => 1], ['unique' => true, 'sparse' => true]);
        $collection->createIndex(['expires_at' => 1], ['expireAfterSeconds' => 0]);
    }

    public function down(): void
    {
        $connection = DB::connection('mongodb');

        if (! $connection instanceof Connection) {
            throw new RuntimeException('Expected MongoDB connection.');
        }

        $connection->getMongoDB()->selectCollection('carts')->drop();
    }
};
