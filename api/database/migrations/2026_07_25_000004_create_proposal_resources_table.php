<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('proposal_resources', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('proposal_id');
            $table->foreign('proposal_id')->references('id')->on('proposals')->onDelete('cascade');
            $table->string('title');
            $table->text('url');
            $table->enum('type', ['document', 'repo', 'paper', 'video', 'article'])->default('paper');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('proposal_resources');
    }
};
