<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('personalizations', function (Blueprint $table) {
            $table->id();
            $table->string('user_id')->unique();
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->enum('theme', ['dark', 'light'])->default('dark');
            $table->enum('theme_color', ['tangelo', 'emerald', 'blue', 'purple', 'crimson'])->default('tangelo');
            $table->enum('font_style', ['sans', 'serif', 'mono'])->default('sans');
            $table->enum('time_format', ['12h', '24h'])->default('12h');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('personalizations');
    }
};
