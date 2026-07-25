<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CompetencyRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'overall_score',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function categoryScores()
    {
        return $this->hasMany(CategoryScore::class, 'competency_record_id');
    }
}
