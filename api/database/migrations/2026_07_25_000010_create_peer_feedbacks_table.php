<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('peer_feedbacks', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('presentation_id')->nullable();
            $table->string('proposal_id')->nullable();
            $table->string('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->string('user_name');
            $table->enum('mastery_rating', ['expert', 'proficient', 'developing', 'needs_work'])->default('proficient');
            $table->text('clear_aspects')->nullable();
            $table->text('improvement_aspects')->nullable();
            $table->text('next_topics')->nullable();
            $table->json('key_takeaways')->nullable();
            $table->boolean('is_anonymous')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('peer_feedbacks');
    }
};
