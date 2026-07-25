<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Quiz extends Model
{
    use HasFactory;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'presentation_id',
        'title',
        'instructions',
        'category',
        'status',
        'passing_score_percent',
        'high_score_threshold_percent',
        'opens_at',
        'closes_at',
        'time_limit_minutes',
        'max_attempts',
        'competency_boost_enabled',
        'global_duration_seconds',
    ];

    protected function casts(): array
    {
        return [
            'opens_at' => 'datetime',
            'closes_at' => 'datetime',
            'competency_boost_enabled' => 'boolean',
        ];
    }

    public function presentation()
    {
        return $this->belongsTo(Presentation::class, 'presentation_id');
    }

    public function questions()
    {
        return $this->hasMany(QuizQuestion::class, 'quiz_id');
    }

    public function submissions()
    {
        return $this->hasMany(QuizSubmission::class, 'quiz_id');
    }
}
