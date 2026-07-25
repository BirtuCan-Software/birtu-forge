<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DeliverableVersion extends Model
{
    use HasFactory;

    protected $fillable = [
        'deliverable_id',
        'version',
        'file_url',
        'notes',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'submitted_at' => 'datetime',
        ];
    }

    public function deliverable()
    {
        return $this->belongsTo(Deliverable::class, 'deliverable_id');
    }
}
