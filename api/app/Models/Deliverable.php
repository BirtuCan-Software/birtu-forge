<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Deliverable extends Model
{
    use HasFactory;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'proposal_id',
        'title',
        'type',
        'requirement',
        'description',
        'due_date',
        'status',
        'reviewer_notes',
    ];

    protected function casts(): array
    {
        return [
            'due_date' => 'date',
        ];
    }

    public function proposal()
    {
        return $this->belongsTo(Proposal::class, 'proposal_id');
    }

    public function versions()
    {
        return $this->hasMany(DeliverableVersion::class, 'deliverable_id')->orderBy('id', 'desc');
    }
}
