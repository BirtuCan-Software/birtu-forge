<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'name',
        'email',
        'password',
        'avatar',
        'role',
        'roles',
        'title',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'roles' => 'array',
            'password' => 'hashed',
        ];
    }

    public function proposals()
    {
        return $this->hasMany(Proposal::class, 'owner_id');
    }

    public function reviewedProposals()
    {
        return $this->hasMany(Proposal::class, 'reviewer_id');
    }

    public function presentations()
    {
        return $this->hasMany(Presentation::class, 'presenter_id');
    }

    public function quizSubmissions()
    {
        return $this->hasMany(QuizSubmission::class, 'user_id');
    }

    public function peerFeedbacks()
    {
        return $this->hasMany(PeerFeedback::class, 'user_id');
    }

    public function competencyRecord()
    {
        return $this->hasOne(CompetencyRecord::class, 'user_id');
    }

    public function auditLogs()
    {
        return $this->hasMany(AuditLog::class, 'actor_id');
    }

    public function notifications()
    {
        return $this->hasMany(NotificationItem::class, 'user_id');
    }

    public function personalization()
    {
        return $this->hasOne(Personalization::class, 'user_id');
    }
}
