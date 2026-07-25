<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quizzes', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('presentation_id')->nullable();
            $table->string('title');
            $table->text('instructions')->nullable();
            $table->string('category');
            $table->enum('status', ['draft', 'published', 'open', 'closed', 'archived'])->default('draft');
            $table->integer('passing_score_percent')->default(80);
            $table->integer('high_score_threshold_percent')->default(95);
            $table->timestamp('opens_at')->nullable();
            $table->timestamp('closes_at')->nullable();
            $table->integer('time_limit_minutes')->nullable()->default(15);
            $table->integer('max_attempts')->default(2);
            $table->boolean('competency_boost_enabled')->default(true);
            $table->integer('global_duration_seconds')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quizzes');
    }
};
