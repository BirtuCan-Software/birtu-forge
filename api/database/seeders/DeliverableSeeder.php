<?php

namespace Database\Seeders;

use App\Models\Deliverable;
use App\Models\DeliverableVersion;
use Illuminate\Database\Seeder;

class DeliverableSeeder extends Seeder
{
    public function run(): void
    {
        $deliverables = [
            [
                'id' => 'DLV-2026-0104',
                'proposal_id' => 'PROP-2026-0012',
                'title' => 'Architecture Design Specification & Latency Benchmark Suite',
                'type' => 'written_document',
                'requirement' => 'mandatory',
                'description' => '30-page architectural analysis and reproducible benchmark scripts.',
                'due_date' => '2026-08-05',
                'status' => 'accepted',
            ],
            [
                'id' => 'DLV-2026-0105',
                'proposal_id' => 'PROP-2026-0012',
                'title' => 'Presentation Deck: Microsegmentation at Scale',
                'type' => 'presentation_slides',
                'requirement' => 'mandatory',
                'description' => 'Slide deck for company-wide architecture presentation.',
                'due_date' => '2026-08-10',
                'status' => 'submitted',
            ],
            [
                'id' => 'DLV-2026-0110',
                'proposal_id' => 'PROP-2026-0014',
                'title' => 'Agent Reasoning Technical Report',
                'type' => 'written_document',
                'requirement' => 'mandatory',
                'description' => 'Comprehensive technical evaluation paper.',
                'due_date' => '2026-08-25',
                'status' => 'not_started',
            ],
            [
                'id' => 'DLV-2026-0111',
                'proposal_id' => 'PROP-2026-0014',
                'title' => 'Presentation Slides: Multi-Agent Patterns',
                'type' => 'presentation_slides',
                'requirement' => 'mandatory',
                'description' => 'Presentation slides for engineering showcase.',
                'due_date' => '2026-08-28',
                'status' => 'not_started',
            ],
            [
                'id' => 'DLV-2026-0080',
                'proposal_id' => 'PROP-2026-0008',
                'title' => 'Rust FFI Module Repository & Documentation',
                'type' => 'code_repository',
                'requirement' => 'mandatory',
                'description' => 'Github repo with native neon bindings.',
                'due_date' => '2026-06-20',
                'status' => 'accepted',
            ],
            [
                'id' => 'DLV-2026-0081',
                'proposal_id' => 'PROP-2026-0008',
                'title' => 'Presentation Slides',
                'type' => 'presentation_slides',
                'requirement' => 'mandatory',
                'description' => 'Presentation deck.',
                'due_date' => '2026-06-25',
                'status' => 'accepted',
            ],
        ];

        foreach ($deliverables as $d) {
            Deliverable::updateOrCreate(['id' => $d['id']], $d);
        }

        // Seed Version History
        $versions = [
            [
                'deliverable_id' => 'DLV-2026-0104',
                'version' => '1.0',
                'file_url' => 'https://birtucan-internal.s3.amazonaws.com/specs/zero-trust-v1.pdf',
                'notes' => 'Initial version',
                'submitted_at' => '2026-07-10 14:20:00',
            ],
            [
                'deliverable_id' => 'DLV-2026-0105',
                'version' => '1.0',
                'file_url' => 'https://slides.birtucan.com/zt-mesh-2026.pdf',
                'notes' => 'Pre-presentation submission',
                'submitted_at' => '2026-07-22 09:15:00',
            ],
            [
                'deliverable_id' => 'DLV-2026-0080',
                'version' => '1.0',
                'file_url' => 'https://github.com/birtucan/rust-node-crypto',
                'notes' => 'Production release',
                'submitted_at' => '2026-06-18 12:00:00',
            ],
            [
                'deliverable_id' => 'DLV-2026-0081',
                'version' => '1.0',
                'file_url' => 'https://slides.birtucan.com/rust-ffi.pdf',
                'notes' => 'Final slides',
                'submitted_at' => '2026-06-24 10:00:00',
            ],
        ];

        foreach ($versions as $ver) {
            DeliverableVersion::create($ver);
        }
    }
}
