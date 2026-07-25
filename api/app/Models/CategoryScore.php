<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CategoryScore extends Model
{
    use HasFactory;

    protected $fillable = [
        'competency_record_id',
        'category',
        'score',
        'level',
        'trend',
        'research_contribution',
        'quiz_contribution',
        'evidence_count',
    ];

    public function competencyRecord()
    {
        return $this->belongsTo(CompetencyRecord::class, 'competency_record_id');
    }
}
