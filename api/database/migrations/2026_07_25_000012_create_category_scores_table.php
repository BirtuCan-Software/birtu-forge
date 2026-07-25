<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('category_scores', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competency_record_id')->constrained('competency_records')->onDelete('cascade');
            $table->string('category');
            $table->float('score')->default(0);
            $table->enum('level', ['Emerging', 'Developing', 'Proficient', 'Advanced', 'Expert'])->default('Emerging');
            $table->float('trend')->default(0);
            $table->float('research_contribution')->default(0);
            $table->float('quiz_contribution')->default(0);
            $table->integer('evidence_count')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('category_scores');
    }
};
