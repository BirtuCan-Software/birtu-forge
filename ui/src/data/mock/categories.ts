import { TechnicalCategory } from "../../types";

export interface CategoryTaxonomyItem {
  category: TechnicalCategory;
  code: string;
  description: string;
  enforcementPolicy: string;
  activeProposalsCount: number;
}

export const MOCK_TAXONOMY: CategoryTaxonomyItem[] = [
  {
    category: "Engineering",
    code: "ENG",
    description: "Core engineering principles, system performance optimization, and architectural best practices.",
    enforcementPolicy: "Requires peer review by lead engineer and benchmark report.",
    activeProposalsCount: 2,
  },
  {
    category: "Programming",
    code: "PRG",
    description: "Language idioms, low-level optimizations, FFI interop, type safety, and memory management.",
    enforcementPolicy: "Requires code repository submission with unit test suite.",
    activeProposalsCount: 4,
  },
  {
    category: "Frameworks",
    code: "FRM",
    description: "Web application frameworks, component libraries, and client-side performance patterns.",
    enforcementPolicy: "Requires interactive demo or working prototype.",
    activeProposalsCount: 3,
  },
  {
    category: "AI & Machine Learning",
    code: "AIML",
    description: "LLM reasoning patterns, agentic workflows, prompt engineering, and model evaluation.",
    enforcementPolicy: "Requires evaluation harness and latency profiling metrics.",
    activeProposalsCount: 5,
  },
  {
    category: "DevOps",
    code: "DVPS",
    description: "CI/CD automation, container orchestration, infrastructure-as-code, and release management.",
    enforcementPolicy: "Requires automated deployment pipeline script.",
    activeProposalsCount: 3,
  },
  {
    category: "Systems Architecture",
    code: "SYS",
    description: "Distributed systems design, service meshes, eBPF, event-driven communication, and microservices.",
    enforcementPolicy: "Requires architecture design specification and latency benchmark suite.",
    activeProposalsCount: 6,
  },
  {
    category: "Research Papers",
    code: "RSH",
    description: "Peer-reviewed technical whitepapers, state-of-the-art literature review, and academic analysis.",
    enforcementPolicy: "Requires formal written research document and presentation slides.",
    activeProposalsCount: 4,
  },
  {
    category: "Testing & Security",
    code: "SEC",
    description: "Penetration testing, static analysis, vulnerability scanning, and automated QA suites.",
    enforcementPolicy: "Requires security threat model and test execution log.",
    activeProposalsCount: 3,
  },
  {
    category: "Cloud Infrastructure",
    code: "CLOUD",
    description: "Multi-cloud management, cloud cost optimization, serverless runtimes, and VPC networking.",
    enforcementPolicy: "Requires IaC Terraform module and cloud cost breakdown.",
    activeProposalsCount: 4,
  },
  {
    category: "Data Engineering & Analytics",
    code: "DATA",
    description: "ETL data pipelines, real-time streaming, data warehousing, and analytics queries.",
    enforcementPolicy: "Requires benchmark query logs and pipeline schema definition.",
    activeProposalsCount: 2,
  },
  {
    category: "Cybersecurity & Governance",
    code: "CYBER",
    description: "IAM policies, zero-trust security controls, regulatory compliance, and audit logging.",
    enforcementPolicy: "Requires security policy document and compliance audit report.",
    activeProposalsCount: 3,
  },
  {
    category: "Mobile & Edge Computing",
    code: "EDGE",
    description: "On-device AI inference, cross-platform mobile apps, offline synchronization, and edge gateways.",
    enforcementPolicy: "Requires compiled mobile/edge executable and offline sync test.",
    activeProposalsCount: 2,
  },
  {
    category: "Quantum & Novel Computing",
    code: "QUANT",
    description: "Quantum circuit simulation, post-quantum cryptography algorithms, and novel hardware acceleration.",
    enforcementPolicy: "Requires simulation results and theoretical proof document.",
    activeProposalsCount: 1,
  },
  {
    category: "Frontend & UI/UX",
    code: "UIUX",
    description: "User experience design systems, accessibility compliance (WCAG AA), responsive styling, and micro-interactions.",
    enforcementPolicy: "Requires design token system and WCAG audit sheet.",
    activeProposalsCount: 4,
  },
  {
    category: "Database & Storage Systems",
    code: "DB",
    description: "Relational SQL performance, NoSQL document databases, vector search indices, and storage engine internals.",
    enforcementPolicy: "Requires EXPLAIN execution plans and vector benchmark logs.",
    activeProposalsCount: 3,
  },
  {
    category: "Distributed Systems & Networking",
    code: "DIST",
    description: "Consensus algorithms (Raft, Paxos), network transport protocols, rate limiting, and fault isolation.",
    enforcementPolicy: "Requires Chaos engineering test report and fault injection log.",
    activeProposalsCount: 5,
  },
];
