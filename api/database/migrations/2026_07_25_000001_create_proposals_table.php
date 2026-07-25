<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('proposals', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('title');
            $table->string('owner_id');
            $table->foreign('owner_id')->references('id')->on('users')->onDelete('cascade');
            $table->string('reviewer_id')->nullable();
            $table->foreign('reviewer_id')->references('id')->on('users')->onDelete('set null');
            $table->string('category');
            $table->enum('difficulty', ['introductory', 'intermediate', 'advanced', 'expert'])->default('intermediate');
            $table->json('tags')->nullable();
            $table->enum('status', [
                'draft',
                'pending_review',
                'changes_requested',
                'approved',
                'in_progress',
                'presentation_scheduled',
                'completed',
                'rejected',
                'overdue',
                'archived'
            ])->default('draft');
            $table->text('problem_statement');
            $table->json('expected_outcomes')->nullable();
            $table->text('scope');
            $table->text('out_of_scope')->nullable();
            $table->string('time_estimate')->default('20 hours');
            $table->date('target_completion_date');
            $table->integer('presentation_duration_minutes')->default(30);
            $table->integer('progress_percent')->default(0);
            $table->text('review_feedback')->nullable();
            $table->json('review_history')->nullable();
            $table->json('activity_history')->nullable();
            $table->json('extension_state')->nullable();
            $table->json('deletion_request')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('proposals');
    }
};
