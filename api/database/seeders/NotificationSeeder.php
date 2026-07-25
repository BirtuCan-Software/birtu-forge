<?php

namespace Database\Seeders;

use App\Models\NotificationItem;
use Illuminate\Database\Seeder;

class NotificationSeeder extends Seeder
{
    public function run(): void
    {
        $notifications = [
            [
                'id' => 'notif_001',
                'user_id' => 'usr_001',
                'title' => 'Proposal Under Review',
                'message' => 'PROP-2026-0014 (Autonomous Agentic Workflows) submitted for review to Marcus Vance.',
                'type' => 'review',
                'read' => false,
                'link' => '/proposals/PROP-2026-0014',
                'timestamp' => '2026-07-21 08:30:00',
            ],
            [
                'id' => 'notif_002',
                'user_id' => 'usr_001',
                'title' => 'Upcoming Presentation',
                'message' => "PRES-2026-0041 'Microsegmentation at Scale' is scheduled for 12 Aug 2026.",
                'type' => 'presentation',
                'read' => false,
                'link' => '/presentations/PRES-2026-0041',
                'timestamp' => '2026-07-20 14:00:00',
            ],
            [
                'id' => 'notif_003',
                'user_id' => 'usr_001',
                'title' => 'Quiz High Score Recorded',
                'message' => 'You scored 100% on Rust FFI Knowledge Test (+12.5 competency boost).',
                'type' => 'assessment',
                'read' => true,
                'link' => '/assessments/quizzes/QUIZ-2026-0140/results',
                'timestamp' => '2026-06-29 10:15:00',
            ],
        ];

        foreach ($notifications as $n) {
            NotificationItem::updateOrCreate(['id' => $n['id']], $n);
        }
    }
}
