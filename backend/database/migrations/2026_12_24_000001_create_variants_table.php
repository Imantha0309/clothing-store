<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('variants', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('product_id');
            $table->string('sku')->unique();
            $table->string('color');
            $table->string('size');
            $table->integer('price_minor');
            $table->integer('stock')->default(0);
            $table->timestamps();

            $table->foreign('product_id')->references('id')->on('products')->onDelete('cascade');
        });

        Schema::table('variants', function (Blueprint $table) {
            $table->index(['product_id', 'sku']);
            $table->index('color');
            $table->index('size');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('variants');
    }
};
