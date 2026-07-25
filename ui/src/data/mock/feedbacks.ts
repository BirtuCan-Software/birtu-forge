import { PeerFeedback } from "../../types";

export const MOCK_FEEDBACKS: PeerFeedback[] = [
  {
    id: "fb_001",
    presentationId: "PRES-2026-0035",
    userId: "usr_001",
    userName: "Alex Rivera",
    masteryRating: "expert",
    clearAspects: "The explanation of Node.js event loop blocks versus Rust thread pool offloading was crystal clear.",
    improvementAspects: "More benchmarks comparing neon versus napi-rs would be great.",
    nextTopics: "SIMD vectorization in WebAssembly.",
    isAnonymous: false,
    createdAt: "2026-06-28T16:30:00Z",
  },
];
