<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('deliverables', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('proposal_id');
            $table->foreign('proposal_id')->references('id')->on('proposals')->onDelete('cascade');
            $table->string('title');
            $table->enum('type', [
                'presentation_slides',
                'written_document',
                'audio_recording',
                'code_repository',
                'working_prototype',
                'cheat_sheet',
                'performance_benchmark',
                'other'
            ])->default('written_document');
            $table->enum('requirement', ['mandatory', 'optional'])->default('mandatory');
            $table->text('description')->nullable();
            $table->date('due_date');
            $table->enum('status', [
                'not_started',
                'in_progress',
                'submitted',
                'accepted',
                'changes_requested',
                'overdue'
            ])->default('not_started');
            $table->text('reviewer_notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('deliverables');
    }
};
