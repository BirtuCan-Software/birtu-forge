<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PeerFeedback extends Model
{
    use HasFactory;

    protected $table = 'peer_feedbacks';

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'presentation_id',
        'proposal_id',
        'user_id',
        'user_name',
        'mastery_rating',
        'clear_aspects',
        'improvement_aspects',
        'next_topics',
        'key_takeaways',
        'is_anonymous',
    ];

    protected function casts(): array
    {
        return [
            'key_takeaways' => 'array',
            'is_anonymous' => 'boolean',
        ];
    }

    public function presentation()
    {
        return $this->belongsTo(Presentation::class, 'presentation_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
