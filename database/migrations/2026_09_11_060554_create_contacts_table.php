<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contacts', function (Blueprint $table) {
            $table->id();
<<<<<<< HEAD

            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->string('name');

            $table->string('phone');

            $table->string('email')
                ->nullable();

            $table->string('group')
                ->nullable();

            $table->boolean('is_active')
                ->default(true);

            $table->timestamps();

            $table->index('phone');
=======
            $table->string('name')->nullable();
            $table->string('phone')->unique();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
>>>>>>> b86b181f7d97bfd8cde0d43619d0c7aa81357440
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contacts');
    }
};