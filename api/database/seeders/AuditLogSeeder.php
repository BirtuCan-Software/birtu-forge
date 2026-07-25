<?php

namespace Database\Seeders;

use App\Models\AuditLog;
use Illuminate\Database\Seeder;

class AuditLogSeeder extends Seeder
{
    public function run(): void
    {
        $logs = [
            [
                'id' => 'audit_001',
                'actor_id' => 'usr_001',
                'action' => 'PROPOSAL_SUBMITTED',
                'entity_type' => 'Proposal',
                'entity_id' => 'PROP-2026-0014',
                'entity_name' => 'Autonomous Agentic Workflows with Gemini 1.5 Flash',
                'summary' => 'Submitted proposal for technical review.',
                'details' => 'Queued for review by Marcus Vance.',
                'timestamp' => '2026-07-21 08:30:00',
            ],
            [
                'id' => 'audit_002',
                'actor_id' => 'usr_002',
                'action' => 'PRESENTATION_COMPLETED',
                'entity_type' => 'Presentation',
                'entity_id' => 'PRES-2026-0035',
                'entity_name' => 'Accelerating Node.js Crypto with Rust N-API Bindings',
                'summary' => 'Completed presentation with 88 attendees and published quiz.',
                'details' => 'Recording URL published to Knowledge Library.',
                'timestamp' => '2026-06-28 16:00:00',
            ],
        ];

        foreach ($logs as $log) {
            AuditLog::updateOrCreate(['id' => $log['id']], $log);
        }
    }
}
