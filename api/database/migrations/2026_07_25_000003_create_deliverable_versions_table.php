<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('deliverable_versions', function (Blueprint $table) {
            $table->id();
            $table->string('deliverable_id');
            $table->foreign('deliverable_id')->references('id')->on('deliverables')->onDelete('cascade');
            $table->string('version')->default('1.0');
            $table->string('file_url', 2048);
            $table->text('notes')->nullable();
            $table->timestamp('submitted_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('deliverable_versions');
    }
};
