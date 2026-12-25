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
        $orders = $mongo->selectCollection('orders');
        $orders->createIndex(['user_id' => 1, 'idempotency_key' => 1], ['unique' => true, 'sparse' => true]);
    }

    public function down(): void
    {
        // no-op
    }
};
