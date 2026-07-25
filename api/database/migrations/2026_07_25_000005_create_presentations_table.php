<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('presentations', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('proposal_id');
            $table->foreign('proposal_id')->references('id')->on('proposals')->onDelete('cascade');
            $table->string('title');
            $table->string('presenter_id');
            $table->foreign('presenter_id')->references('id')->on('users')->onDelete('cascade');
            $table->string('category');
            $table->enum('status', ['draft', 'scheduled', 'live', 'completed', 'cancelled'])->default('scheduled');
            $table->timestamp('starts_at');
            $table->integer('duration_minutes')->default(45);
            $table->string('timezone')->default('Europe/London');
            $table->enum('location_type', ['physical', 'video', 'hybrid'])->default('hybrid');
            $table->string('location')->nullable();
            $table->text('meeting_url')->nullable();
            $table->integer('capacity')->nullable()->default(100);
            $table->integer('attendee_count')->default(0);
            $table->text('recording_url')->nullable();
            $table->string('quiz_id')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('presentations');
    }
};
