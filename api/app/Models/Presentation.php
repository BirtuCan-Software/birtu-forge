<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Presentation extends Model
{
    use HasFactory;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'proposal_id',
        'title',
        'presenter_id',
        'category',
        'status',
        'starts_at',
        'duration_minutes',
        'timezone',
        'location_type',
        'location',
        'meeting_url',
        'capacity',
        'attendee_count',
        'recording_url',
        'quiz_id',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
        ];
    }

    public function proposal()
    {
        return $this->belongsTo(Proposal::class, 'proposal_id');
    }

    public function presenter()
    {
        return $this->belongsTo(User::class, 'presenter_id');
    }

    public function agenda()
    {
        return $this->hasMany(AgendaItem::class, 'presentation_id');
    }

    public function quiz()
    {
        return $this->hasOne(Quiz::class, 'presentation_id');
    }

    public function peerFeedbacks()
    {
        return $this->hasMany(PeerFeedback::class, 'presentation_id');
    }
}
