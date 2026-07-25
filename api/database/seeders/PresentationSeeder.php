<?php

namespace Database\Seeders;

use App\Models\AgendaItem;
use App\Models\Presentation;
use Illuminate\Database\Seeder;

class PresentationSeeder extends Seeder
{
    public function run(): void
    {
        $presentations = [
            [
                'id' => 'PRES-2026-0041',
                'proposal_id' => 'PROP-2026-0012',
                'title' => 'Microsegmentation at Scale with eBPF & Envoy Mesh',
                'presenter_id' => 'usr_001',
                'category' => 'Systems Architecture',
                'status' => 'scheduled',
                'starts_at' => '2026-08-12 14:00:00',
                'duration_minutes' => 45,
                'timezone' => 'Europe/London',
                'location_type' => 'hybrid',
                'location' => 'Main Tech Auditorium / Google Meet',
                'meeting_url' => 'https://meet.google.com/birtu-ztm-2026',
                'capacity' => 100,
                'attendee_count' => 42,
                'quiz_id' => 'QUIZ-2026-0188',
                'recording_url' => '',
            ],
            [
                'id' => 'PRES-2026-0035',
                'proposal_id' => 'PROP-2026-0008',
                'title' => 'Accelerating Node.js Crypto with Rust N-API Bindings',
                'presenter_id' => 'usr_002',
                'category' => 'Programming',
                'status' => 'completed',
                'starts_at' => '2026-06-28 15:00:00',
                'duration_minutes' => 60,
                'timezone' => 'Europe/London',
                'location_type' => 'video',
                'location' => 'Google Meet Video Link',
                'meeting_url' => 'https://meet.google.com/birtu-rust-ffi',
                'capacity' => 150,
                'attendee_count' => 88,
                'quiz_id' => 'QUIZ-2026-0140',
                'recording_url' => 'https://birtucan-internal.s3.amazonaws.com/recordings/rust-ffi-2026.mp4',
            ],
        ];

        foreach ($presentations as $p) {
            Presentation::updateOrCreate(['id' => $p['id']], $p);
        }

        // Seed Agenda Items
        $agendas = [
            [
                'id' => 'ag1',
                'presentation_id' => 'PRES-2026-0041',
                'title' => 'Problem Context & Modern Perimeter Limits',
                'duration_minutes' => 10,
                'description' => 'Why conventional firewalls collapse in Kubernetes.',
                'completed' => false,
            ],
            [
                'id' => 'ag2',
                'presentation_id' => 'PRES-2026-0041',
                'title' => 'eBPF vs Sidecar envoy latency profiling',
                'duration_minutes' => 20,
                'description' => 'Live benchmark analysis and metrics.',
                'completed' => false,
            ],
            [
                'id' => 'ag3',
                'presentation_id' => 'PRES-2026-0041',
                'title' => 'Interactive Q&A and Deployment Guide',
                'duration_minutes' => 15,
                'description' => 'Audience questions and rollout plan.',
                'completed' => false,
            ],
            [
                'id' => 'ag10',
                'presentation_id' => 'PRES-2026-0035',
                'title' => 'JS Runtime Limits in High Density Cryptography',
                'duration_minutes' => 15,
                'description' => 'Overview of Node V8 event loop blocks.',
                'completed' => true,
            ],
            [
                'id' => 'ag11',
                'presentation_id' => 'PRES-2026-0035',
                'title' => 'Rust N-API Interop',
                'duration_minutes' => 30,
                'description' => 'Code walkthrough and memory layout.',
                'completed' => true,
            ],
            [
                'id' => 'ag12',
                'presentation_id' => 'PRES-2026-0035',
                'title' => 'Q&A and Benchmark Results',
                'duration_minutes' => 15,
                'description' => 'Live benchmark run.',
                'completed' => true,
            ],
        ];

        foreach ($agendas as $ag) {
            AgendaItem::updateOrCreate(['id' => $ag['id']], $ag);
        }
    }
}
