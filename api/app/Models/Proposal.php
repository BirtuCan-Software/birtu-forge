<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Proposal extends Model
{
    use HasFactory;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'title',
        'owner_id',
        'reviewer_id',
        'category',
        'difficulty',
        'tags',
        'status',
        'problem_statement',
        'expected_outcomes',
        'scope',
        'out_of_scope',
        'time_estimate',
        'target_completion_date',
        'presentation_duration_minutes',
        'progress_percent',
        'review_feedback',
        'review_history',
        'activity_history',
        'extension_state',
        'deletion_request',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'tags' => 'array',
            'expected_outcomes' => 'array',
            'review_history' => 'array',
            'activity_history' => 'array',
            'extension_state' => 'array',
            'deletion_request' => 'array',
            'target_completion_date' => 'date',
            'submitted_at' => 'datetime',
        ];
    }

    public function owner()
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewer_id');
    }

    public function deliverables()
    {
        return $this->hasMany(Deliverable::class, 'proposal_id');
    }

    public function resources()
    {
        return $this->hasMany(ProposalResource::class, 'proposal_id');
    }

    public function presentations()
    {
        return $this->hasMany(Presentation::class, 'proposal_id');
    }
}
