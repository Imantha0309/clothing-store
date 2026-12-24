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
        $collections = iterator_to_array($mongo->listCollections());
        $exists = false;
        foreach ($collections as $collectionInfo) {
            if ($collectionInfo->getName() === 'products') {
                $exists = true;
                break;
            }
        }

        if (! $exists) {
            $mongo->createCollection('products');
        }

        $mongo->selectCollection('products')->createIndex(
            ['slug' => 1],
            ['unique' => true]
        );
    }

    public function down(): void
    {
        $connection = DB::connection('mongodb');

        if (! $connection instanceof Connection) {
            throw new RuntimeException('Expected MongoDB connection.');
        }

        $collection = $connection->getMongoDB()->selectCollection('products');
        $indexes = iterator_to_array($collection->listIndexes());
        foreach ($indexes as $index) {
            if ($index->getName() === 'slug_1') {
                $collection->dropIndex('slug_1');
            }
        }
    }
};
