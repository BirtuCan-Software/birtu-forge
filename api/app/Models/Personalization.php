<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Personalization extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'theme',
        'theme_color',
        'font_style',
        'time_format',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
