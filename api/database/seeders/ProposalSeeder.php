<?php

namespace Database\Seeders;

use App\Models\Proposal;
use App\Models\ProposalResource;
use Illuminate\Database\Seeder;

class ProposalSeeder extends Seeder
{
    public function run(): void
    {
        $proposals = [
            [
                'id' => 'PROP-2026-0012',
                'title' => 'Zero-Trust Service Mesh Architecture for High-Throughput Kubernetes Clusters',
                'owner_id' => 'usr_001',
                'reviewer_id' => 'usr_002',
                'category' => 'Systems Architecture',
                'difficulty' => 'advanced',
                'tags' => ['Kubernetes', 'Istio', 'Zero-Trust', 'mTLS', 'eBPF'],
                'status' => 'in_progress',
                'problem_statement' => 'Legacy boundary defenses fail to satisfy modern compliance and latency SLAs when inter-service pod density exceeds 1,000 pods per node cluster.',
                'expected_outcomes' => [
                    'Benchmarked throughput for eBPF-based Cilium vs Istio Ambient Mesh.',
                    'Production-ready Envoy filter policy template.',
                    'Comprehensive latency overhead report.',
                ],
                'scope' => 'Covers mesh sidecar performance, mTLS handshakes, and eBPF acceleration in Kubernetes 1.30+.',
                'out_of_scope' => 'Non-containerized VM migration tools and bare-metal hardware provisioning.',
                'time_estimate' => '60 hours',
                'target_completion_date' => '2026-08-15',
                'presentation_duration_minutes' => 45,
                'progress_percent' => 75,
                'extension_state' => [
                    'used' => 0,
                    'maxAllowed' => 1,
                    'status' => 'none',
                    'originalDeadline' => '2026-08-15',
                    'currentDeadline' => '2026-08-15',
                ],
                'submitted_at' => '2026-06-03 11:00:00',
            ],
            [
                'id' => 'PROP-2026-0014',
                'title' => 'Autonomous Agentic Workflows with Gemini 1.5 Flash Reasoning Patterns',
                'owner_id' => 'usr_001',
                'reviewer_id' => 'usr_002',
                'category' => 'AI & Machine Learning',
                'difficulty' => 'expert',
                'tags' => ['Gemini', 'LLM', 'Agentic', 'ReAct', 'Tool Use'],
                'status' => 'pending_review',
                'problem_statement' => 'Evaluating structured function calling versus structured JSON output schemas for complex multi-step reasoning agents.',
                'expected_outcomes' => [
                    'Evaluation harness for agent precision.',
                    'Latency profiling across token context windows.',
                ],
                'scope' => 'Server-side integration with TypeScript Google GenAI SDK.',
                'out_of_scope' => 'On-device mobile quantized edge inference models.',
                'time_estimate' => '40 hours',
                'target_completion_date' => '2026-09-01',
                'presentation_duration_minutes' => 30,
                'progress_percent' => 20,
                'extension_state' => [
                    'used' => 0,
                    'maxAllowed' => 1,
                    'status' => 'none',
                    'originalDeadline' => '2026-09-01',
                    'currentDeadline' => '2026-09-01',
                ],
                'submitted_at' => '2026-07-21 08:30:00',
            ],
            [
                'id' => 'PROP-2026-0008',
                'title' => 'Rust FFI Bindings for High-Performance Cryptography in Node.js',
                'owner_id' => 'usr_002',
                'reviewer_id' => 'usr_003',
                'category' => 'Programming',
                'difficulty' => 'advanced',
                'tags' => ['Rust', 'Node.js', 'N-API', 'Cryptography', 'Security'],
                'status' => 'completed',
                'problem_statement' => 'JS runtime overhead in cryptographic hashing during high-density payload verification.',
                'expected_outcomes' => [
                    '10x throughput improvement over native Crypto module using Rust Neon/N-API bindings.',
                ],
                'scope' => 'AES-256-GCM and ChaCha20-Poly1305 binding implementations.',
                'out_of_scope' => 'Legacy WebCrypto browser polyfills.',
                'time_estimate' => '50 hours',
                'target_completion_date' => '2026-06-30',
                'presentation_duration_minutes' => 60,
                'progress_percent' => 100,
                'extension_state' => [
                    'used' => 0,
                    'maxAllowed' => 1,
                    'status' => 'none',
                    'originalDeadline' => '2026-06-30',
                    'currentDeadline' => '2026-06-30',
                ],
                'submitted_at' => '2026-05-12 10:00:00',
            ],
        ];

        foreach ($proposals as $p) {
            Proposal::updateOrCreate(['id' => $p['id']], $p);
        }

        // Seed Proposal External Resources
        $resources = [
            [
                'id' => 'r1',
                'proposal_id' => 'PROP-2026-0012',
                'title' => 'eBPF Kernel BPF_PROG_TYPE Specification',
                'url' => 'https://ebpf.io/docs',
                'type' => 'paper',
                'notes' => 'Core kernel interface reference',
            ],
            [
                'id' => 'r2',
                'proposal_id' => 'PROP-2026-0012',
                'title' => 'Istio Ambient Mesh Security Model',
                'url' => 'https://istio.io',
                'type' => 'document',
                'notes' => 'Sidecarless architecture guide',
            ],
            [
                'id' => 'r3',
                'proposal_id' => 'PROP-2026-0014',
                'title' => 'Google GenAI TypeScript SDK Documentation',
                'url' => 'https://ai.google.dev',
                'type' => 'document',
                'notes' => 'Official API SDK details',
            ],
        ];

        foreach ($resources as $res) {
            ProposalResource::updateOrCreate(['id' => $res['id']], $res);
        }
    }
}
