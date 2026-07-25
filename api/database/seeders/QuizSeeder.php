<?php

namespace Database\Seeders;

use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\QuizSubmission;
use Illuminate\Database\Seeder;

class QuizSeeder extends Seeder
{
    public function run(): void
    {
        $quizzes = [
            [
                'id' => 'QUIZ-2026-0188',
                'presentation_id' => 'PRES-2026-0041',
                'title' => 'Zero-Trust Service Mesh & eBPF Assessment',
                'instructions' => 'Complete this 5-question evaluation to earn +15.0 Systems Architecture competency boost.',
                'category' => 'Systems Architecture',
                'status' => 'published',
                'passing_score_percent' => 80,
                'high_score_threshold_percent' => 95,
                'opens_at' => '2026-08-12 14:45:00',
                'closes_at' => '2026-08-19 23:59:00',
                'time_limit_minutes' => 15,
                'max_attempts' => 2,
                'competency_boost_enabled' => true,
            ],
            [
                'id' => 'QUIZ-2026-0140',
                'presentation_id' => 'PRES-2026-0035',
                'title' => 'Rust FFI Cryptography Knowledge Test',
                'instructions' => 'Evaluation for Rust Node.js interop.',
                'category' => 'Programming',
                'status' => 'closed',
                'passing_score_percent' => 75,
                'high_score_threshold_percent' => 90,
                'opens_at' => '2026-06-28 16:00:00',
                'closes_at' => '2026-07-05 23:59:00',
                'time_limit_minutes' => 10,
                'max_attempts' => 1,
                'competency_boost_enabled' => true,
            ],
        ];

        foreach ($quizzes as $q) {
            Quiz::updateOrCreate(['id' => $q['id']], $q);
        }

        // Seed Quiz Questions
        $questions = [
            [
                'id' => 'q1',
                'quiz_id' => 'QUIZ-2026-0188',
                'prompt' => 'Which Linux kernel feature enables Cilium to bypass TCP/IP stack overhead for pod-to-pod local traffic?',
                'type' => 'multiple_choice',
                'options' => ['eBPF sockmap redirection', 'iptables PREROUTING NAT', 'XDP driver layer packet drops', 'cgroups v1 memory limits'],
                'correct_answer' => '0',
                'explanation' => 'eBPF sockmap directly routes packets between socket buffers without traversing full IP stack code paths.',
                'points' => 20,
                'sub_skill' => 'eBPF Kernel Internals',
                'difficulty' => 'hard',
                'duration_seconds' => 30,
            ],
            [
                'id' => 'q2',
                'quiz_id' => 'QUIZ-2026-0188',
                'prompt' => 'What is the primary difference in proxy architecture between Istio Sidecar and Istio Ambient Mesh?',
                'type' => 'multiple_choice',
                'options' => [
                    'Sidecars inject an Envoy container per pod; Ambient splits ztunnel (L4) and waypoint proxies (L7).',
                    'Ambient Mesh requires a custom Linux kernel patch.',
                    'Sidecars use eBPF while Ambient relies solely on iptables.',
                    'There is no architectural difference.',
                ],
                'correct_answer' => '0',
                'explanation' => 'Ambient isolates L4 mTLS handling to a node-level ztunnel, avoiding per-pod proxy memory overhead.',
                'points' => 20,
                'sub_skill' => 'Service Mesh Architecture',
                'difficulty' => 'medium',
                'duration_seconds' => 25,
            ],
            [
                'id' => 'q3',
                'quiz_id' => 'QUIZ-2026-0188',
                'prompt' => 'Enter the acronym for the mutual authentication protocol used by Envoy to verify service identities:',
                'type' => 'short_answer',
                'options' => null,
                'correct_answer' => 'mTLS',
                'explanation' => 'mTLS (Mutual Transport Layer Security) validates both client and server certificates.',
                'points' => 20,
                'sub_skill' => 'Security Protocols',
                'difficulty' => 'easy',
                'duration_seconds' => 15,
            ],
            [
                'id' => 'q10',
                'quiz_id' => 'QUIZ-2026-0140',
                'prompt' => 'Which mechanism prevents garbage collection races when passing buffer pointers from Node.js to Rust via N-API?',
                'type' => 'multiple_choice',
                'options' => ['napi_ref persistent handles', 'Raw unsafe pointers', 'C++ smart pointers', 'JS ArrayBuffer clone'],
                'correct_answer' => '0',
                'explanation' => 'napi_ref creates persistent handles holding objects alive across native asynchronous boundaries.',
                'points' => 50,
                'sub_skill' => 'N-API Memory Safety',
                'difficulty' => 'hard',
                'duration_seconds' => 30,
            ],
            [
                'id' => 'q11',
                'quiz_id' => 'QUIZ-2026-0140',
                'prompt' => 'What is the key advantage of ChaCha20-Poly1305 over AES-256-GCM on CPUs without hardware AES acceleration?',
                'type' => 'multiple_choice',
                'options' => ['Significantly higher throughput in software-only execution', 'Smaller key size', 'Does not require a nonce', 'Supports multi-threading natively'],
                'correct_answer' => '0',
                'explanation' => 'ChaCha20 is designed to run efficiently in pure software without specialized hardware vectors.',
                'points' => 50,
                'sub_skill' => 'Cryptographic Engineering',
                'difficulty' => 'medium',
                'duration_seconds' => 25,
            ],
        ];

        foreach ($questions as $q) {
            QuizQuestion::updateOrCreate(['id' => $q['id']], $q);
        }

        // Seed Quiz Submissions
        QuizSubmission::updateOrCreate(
            ['id' => 'sub_001'],
            [
                'quiz_id' => 'QUIZ-2026-0140',
                'user_id' => 'usr_001',
                'user_name' => 'Alex Rivera',
                'score_percent' => 100,
                'passed' => true,
                'answers' => ['q10' => '0', 'q11' => '0'],
                'competency_boost_earned' => 12.5,
                'submitted_at' => '2026-06-29 10:15:00',
            ]
        );
    }
}
