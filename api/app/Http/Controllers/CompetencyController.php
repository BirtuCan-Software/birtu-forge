<?php

namespace App\Http\Controllers;

use App\Http\Resources\CompetencyRecordResource;
use App\Models\CategoryScore;
use App\Models\CompetencyRecord;
use App\Models\Presentation;
use App\Models\Proposal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CompetencyController extends Controller
{
    private array $all16Categories = [
        'Engineering',
        'Programming',
        'Frameworks',
        'AI & Machine Learning',
        'DevOps',
        'Systems Architecture',
        'Research Papers',
        'Testing & Security',
        'Cloud Infrastructure',
        'Data Engineering & Analytics',
        'Cybersecurity & Governance',
        'Mobile & Edge Computing',
        'Quantum & Novel Computing',
        'Frontend & UI/UX',
        'Database & Storage Systems',
        'Distributed Systems & Networking',
    ];

    public function getPersonalCompetency(Request $request, ?string $userId = null): JsonResponse
    {
        $targetUserId = $userId ?: $request->user()->id;

        $record = CompetencyRecord::with('categoryScores')->where('user_id', $targetUserId)->first();

        if (!$record) {
            $record = CompetencyRecord::create([
                'user_id' => $targetUserId,
                'overall_score' => 0,
            ]);
        }

        // Guarantee all 16 domains are populated
        $existingCats = $record->categoryScores->keyBy('category');

        foreach ($this->all16Categories as $catName) {
            if (!$existingCats->has($catName)) {
                CategoryScore::create([
                    'competency_record_id' => $record->id,
                    'category' => $catName,
                    'score' => 0,
                    'level' => 'Emerging',
                    'trend' => 0,
                    'research_contribution' => 0,
                    'quiz_contribution' => 0,
                    'evidence_count' => 0,
                ]);
            }
        }

        $record->load('categoryScores');
        $scores = $record->categoryScores->pluck('score');
        if ($scores->count() > 0) {
            $record->update(['overall_score' => round($scores->average(), 1)]);
        }

        return response()->json(new CompetencyRecordResource($record));
    }

    public function getOrgMetrics(): JsonResponse
    {
        $activeProposals = Proposal::count();
        $upcomingPresentations = Presentation::where('status', 'scheduled')->count();
        $overdueCount = Proposal::where('status', 'overdue')->count();

        $categoryStats = CategoryScore::selectRaw('category, AVG(score) as score, AVG(trend) as trend')
            ->groupBy('category')
            ->get()
            ->keyBy('category');
        $heatmap = collect($this->all16Categories)->map(function ($category) use ($categoryStats) {
            $stats = $categoryStats->get($category);

            return [
                'category' => $category,
                'score' => round((float) ($stats?->score ?? 0), 1),
                'trend' => round((float) ($stats?->trend ?? 0), 1),
            ];
        })->all();
        $skillCoverageIndex = count($heatmap) > 0
            ? round(collect($heatmap)->avg('score'), 1)
            : 0;

        return response()->json([
            'activeResearchTopicsCount' => $activeProposals,
            'upcomingShowcaseSlotsCount' => $upcomingPresentations,
            'overdueResearchCount' => $overdueCount,
            'skillCoverageIndex' => $skillCoverageIndex,
            'skillCoverageTargetTrend' => round(collect($heatmap)->avg('trend'), 1),
            'lastUpdated' => now()->toDateString(),
            'heatmap' => $heatmap,
        ]);
    }

    public function getCategoryTaxonomy(): JsonResponse
    {
        $activeCounts = Proposal::selectRaw('category, COUNT(*) as total')
            ->whereNotIn('status', ['archived', 'rejected'])
            ->groupBy('category')
            ->pluck('total', 'category');

        $taxonomy = [
            ['category' => 'Engineering', 'code' => 'ENG', 'description' => 'Core engineering principles, system performance optimization, and architectural best practices.', 'enforcementPolicy' => 'Requires peer review by lead engineer and benchmark report.'],
            ['category' => 'Programming', 'code' => 'PRG', 'description' => 'Language idioms, low-level optimizations, FFI interop, type safety, and memory management.', 'enforcementPolicy' => 'Requires code repository submission with unit test suite.'],
            ['category' => 'Frameworks', 'code' => 'FRM', 'description' => 'Web application frameworks, component libraries, and client-side performance patterns.', 'enforcementPolicy' => 'Requires interactive demo or working prototype.'],
            ['category' => 'AI & Machine Learning', 'code' => 'AIML', 'description' => 'LLM reasoning patterns, agentic workflows, prompt engineering, and model evaluation.', 'enforcementPolicy' => 'Requires evaluation harness and latency profiling metrics.'],
            ['category' => 'DevOps', 'code' => 'DVPS', 'description' => 'CI/CD automation, container orchestration, infrastructure-as-code, and release management.', 'enforcementPolicy' => 'Requires automated deployment pipeline script.'],
            ['category' => 'Systems Architecture', 'code' => 'SYS', 'description' => 'Distributed systems design, service meshes, eBPF, event-driven communication, and microservices.', 'enforcementPolicy' => 'Requires architecture design specification and latency benchmark suite.'],
            ['category' => 'Research Papers', 'code' => 'RSH', 'description' => 'Peer-reviewed technical whitepapers, state-of-the-art literature review, and academic analysis.', 'enforcementPolicy' => 'Requires formal written research document and presentation slides.'],
            ['category' => 'Testing & Security', 'code' => 'SEC', 'description' => 'Penetration testing, static analysis, vulnerability scanning, and automated QA suites.', 'enforcementPolicy' => 'Requires security threat model and test execution log.'],
            ['category' => 'Cloud Infrastructure', 'code' => 'CLOUD', 'description' => 'Multi-cloud management, cloud cost optimization, serverless runtimes, and VPC networking.', 'enforcementPolicy' => 'Requires IaC Terraform module and cloud cost breakdown.'],
            ['category' => 'Data Engineering & Analytics', 'code' => 'DATA', 'description' => 'ETL data pipelines, real-time streaming, data warehousing, and analytics queries.', 'enforcementPolicy' => 'Requires benchmark query logs and pipeline schema definition.'],
            ['category' => 'Cybersecurity & Governance', 'code' => 'CYBER', 'description' => 'IAM policies, zero-trust security controls, regulatory compliance, and audit logging.', 'enforcementPolicy' => 'Requires security policy document and compliance audit report.'],
            ['category' => 'Mobile & Edge Computing', 'code' => 'EDGE', 'description' => 'On-device AI inference, cross-platform mobile apps, offline synchronization, and edge gateways.', 'enforcementPolicy' => 'Requires compiled mobile/edge executable and offline sync test.'],
            ['category' => 'Quantum & Novel Computing', 'code' => 'QUANT', 'description' => 'Quantum circuit simulation, post-quantum cryptography algorithms, and novel hardware acceleration.', 'enforcementPolicy' => 'Requires simulation results and theoretical proof document.'],
            ['category' => 'Frontend & UI/UX', 'code' => 'UIUX', 'description' => 'User experience design systems, accessibility compliance (WCAG AA), responsive styling, and micro-interactions.', 'enforcementPolicy' => 'Requires design token system and WCAG audit sheet.'],
            ['category' => 'Database & Storage Systems', 'code' => 'DB', 'description' => 'Relational SQL performance, NoSQL document databases, vector search indices, and storage engine internals.', 'enforcementPolicy' => 'Requires EXPLAIN execution plans and vector benchmark logs.'],
            ['category' => 'Distributed Systems & Networking', 'code' => 'DIST', 'description' => 'Consensus algorithms (Raft, Paxos), network transport protocols, rate limiting, and fault isolation.', 'enforcementPolicy' => 'Requires Chaos engineering test report and fault injection log.'],
        ];

        return response()->json(collect($taxonomy)->map(fn ($item) => [
            ...$item,
            'activeProposalsCount' => (int) ($activeCounts[$item['category']] ?? 0),
        ]));
    }
}
