<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('proposals', function (Blueprint $table) {
            $table->index(['status', 'created_at']);
            $table->index(['owner_id', 'created_at']);
            $table->index(['category', 'difficulty']);
        });

        Schema::table('deliverables', function (Blueprint $table) {
            $table->index(['status', 'due_date']);
        });

        Schema::table('presentations', function (Blueprint $table) {
            $table->index(['status', 'starts_at']);
        });

        Schema::table('quizzes', function (Blueprint $table) {
            $table->index(['presentation_id', 'created_at']);
            $table->index(['category', 'status']);
        });

        Schema::table('peer_feedbacks', function (Blueprint $table) {
            $table->index(['proposal_id', 'created_at']);
            $table->index(['presentation_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::table('peer_feedbacks', function (Blueprint $table) {
            $table->dropIndex(['proposal_id', 'created_at']);
            $table->dropIndex(['presentation_id', 'created_at']);
        });
        Schema::table('quizzes', function (Blueprint $table) {
            $table->dropIndex(['presentation_id', 'created_at']);
            $table->dropIndex(['category', 'status']);
        });
        Schema::table('presentations', function (Blueprint $table) {
            $table->dropIndex(['status', 'starts_at']);
        });
        Schema::table('deliverables', function (Blueprint $table) {
            $table->dropIndex(['status', 'due_date']);
        });
        Schema::table('proposals', function (Blueprint $table) {
            $table->dropIndex(['status', 'created_at']);
            $table->dropIndex(['owner_id', 'created_at']);
            $table->dropIndex(['category', 'difficulty']);
        });
    }
};
