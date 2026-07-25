<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agenda_items', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('presentation_id');
            $table->foreign('presentation_id')->references('id')->on('presentations')->onDelete('cascade');
            $table->string('title');
            $table->integer('duration_minutes')->default(15);
            $table->text('description')->nullable();
            $table->boolean('completed')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agenda_items');
    }
};
