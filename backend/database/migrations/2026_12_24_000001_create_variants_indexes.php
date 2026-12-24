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
            if ($collectionInfo->getName() === 'variants') {
                $exists = true;
                break;
            }
        }

        if (! $exists) {
            $mongo->createCollection('variants');
        }

        $mongo->selectCollection('variants')->createIndex(
            ['sku' => 1],
            ['unique' => true]
        );
        $mongo->selectCollection('variants')->createIndex(
            ['product_id' => 1]
        );
    }

    public function down(): void
    {
        $connection = DB::connection('mongodb');

        if (! $connection instanceof Connection) {
            throw new RuntimeException('Expected MongoDB connection.');
        }

        $collection = $connection->getMongoDB()->selectCollection('variants');
        $indexes = iterator_to_array($collection->listIndexes());
        foreach ($indexes as $index) {
            $name = $index->getName();
            if (in_array($name, ['sku_1', 'product_id_1'], true)) {
                $collection->dropIndex($name);
            }
        }
    }
};
