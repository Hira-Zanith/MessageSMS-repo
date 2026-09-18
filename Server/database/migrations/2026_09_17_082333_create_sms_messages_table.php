<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sms_messages', function (Blueprint $table) {
            $table->id();

            // Owner
            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            // Optional campaign
            $table->foreignId('campaign_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            // Recipient
            $table->string('to');

            // Sender
            $table->string('from')->nullable();

            // SMS content
            $table->text('message');

            // Provider information
            $table->string('provider')->default('mocean');
            $table->string('provider_message_id')->nullable()->index();

            // Sending status
            $table->enum('status', [
                'pending',
                'sent',
                'delivered',
                'failed',
                'expired',
                'cancelled',
            ])->default('pending');

            // Provider error
            $table->string('error_code')->nullable();
            $table->text('error_message')->nullable();

            // Delivery report time
            $table->timestamp('delivered_at')->nullable();

            $table->timestamps();

            // Useful index
            $table->index(['user_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sms_messages');
    }
};