<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Support\Str;

class AuditLogService
{
    public static function log(
        ?User $actor,
        string $action,
        string $entityType,
        string $entityId,
        string $entityName,
        string $summary,
        ?string $details = null
    ): AuditLog {
        return AuditLog::create([
            'id' => 'audit_'.Str::random(8),
            'actor_id' => $actor?->id,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'entity_name' => $entityName,
            'summary' => $summary,
            'details' => $details,
            'timestamp' => now(),
        ]);
    }
}
