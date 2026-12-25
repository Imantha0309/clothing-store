<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('carts', function (Blueprint $table) {
            $table->id();
            $table->string('guest_token')->nullable();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->integer('total_minor')->default(0);
            $table->string('currency')->default('LKR');
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            // Foreign key removed - users table doesn't exist (MongoDB origin)
        });

        Schema::table('carts', function (Blueprint $table) {
            $table->index('guest_token');
            $table->index('user_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('carts');
    }
};
