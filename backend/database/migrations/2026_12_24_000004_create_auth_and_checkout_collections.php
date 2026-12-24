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

        foreach (['personal_access_tokens', 'password_reset_tokens', 'users', 'orders', 'payments', 'webhook_events', 'jobs', 'failed_jobs'] as $name) {
            if (! in_array($name, $existing, true)) {
                $mongo->createCollection($name);
            }
        }

        $tokens = $mongo->selectCollection('personal_access_tokens');
        $tokens->createIndex(['token' => 1], ['unique' => true]);
        $tokens->createIndex(['tokenable_type' => 1, 'tokenable_id' => 1]);

        $resets = $mongo->selectCollection('password_reset_tokens');
        $resets->createIndex(['email' => 1]);

        $users = $mongo->selectCollection('users');
        $users->createIndex(['email' => 1], ['unique' => true]);

        $orders = $mongo->selectCollection('orders');
        $orders->createIndex(['number' => 1], ['unique' => true]);
        $orders->createIndex(['user_id' => 1]);

        $payments = $mongo->selectCollection('payments');
        $payments->createIndex(['provider_ref' => 1], ['unique' => true, 'sparse' => true]);
        $payments->createIndex(['order_id' => 1]);

        $webhooks = $mongo->selectCollection('webhook_events');
        $webhooks->createIndex(['provider' => 1, 'event_id' => 1], ['unique' => true]);
    }

    public function down(): void
    {
        $connection = DB::connection('mongodb');
        if (! $connection instanceof Connection) {
            throw new RuntimeException('Expected MongoDB connection.');
        }

        $mongo = $connection->getMongoDB();
        foreach (['personal_access_tokens', 'password_reset_tokens', 'payments', 'webhook_events'] as $name) {
            $mongo->selectCollection($name)->drop();
        }
    }
};
