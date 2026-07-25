<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('actor_id')->nullable();
            $table->foreign('actor_id')->references('id')->on('users')->onDelete('set null');
            $table->string('action');
            $table->string('entity_type');
            $table->string('entity_id');
            $table->string('entity_name');
            $table->text('summary');
            $table->text('details')->nullable();
            $table->timestamp('timestamp')->useCurrent();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
