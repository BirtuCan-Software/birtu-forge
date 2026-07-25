import { FC } from "react";
import {
  Sparkles,
  FileText,
  Sliders,
  CheckSquare,
  Layers,
  Send,
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  HelpCircle,
  Play,
  Lightbulb
} from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";

interface ProposalTourModalProps {
  onAutoFillSample?: () => void;
}

export const ProposalTourModal: FC<ProposalTourModalProps> = ({ onAutoFillSample }) => {
  const {
    isProposalTourOpen,
    setProposalTourOpen,
    proposalTourStep,
    setProposalTourStep,
    setHasSeenProposalTour,
    triggerPulseNewProposalButton,
    navigate,
    addToast
  } = useAppStore();

  if (!isProposalTourOpen) return null;

  const totalSteps = 5;

  const handleClose = () => {
    setHasSeenProposalTour(true);
    setProposalTourOpen(false);
  };

  const handleNext = () => {
    if (proposalTourStep < totalSteps) {
      setProposalTourStep(proposalTourStep + 1);
    } else {
      handleClose();
      triggerPulseNewProposalButton();
      navigate("/proposals");
      addToast("info", "Tour completed! Click New Proposal to start.");
    }
  };

  const handlePrev = () => {
    if (proposalTourStep > 1) {
      setProposalTourStep(proposalTourStep - 1);
    }
  };

  const handleTryCreation = () => {
    handleClose();
    triggerPulseNewProposalButton();
    navigate("/proposals");
  };

  const handleTrySampleAndNavigate = () => {
    handleClose();
    navigate("/proposals/new");
    if (onAutoFillSample) {
      setTimeout(() => {
        onAutoFillSample();
      }, 100);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--surface-2)]/50">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[var(--tangelo-500)]/15 border border-[var(--tangelo-500)]/30 flex items-center justify-center text-[var(--tangelo-500)]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                Proposal Creation Guide
                <span className="text-[10px] font-mono-data px-2 py-0.5 rounded-full bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] font-bold">
                  Step {proposalTourStep} of {totalSteps}
                </span>
              </h2>
              <p className="text-[11px] text-[var(--text-tertiary)]">
                Learn how to submit high-impact technical research proposals
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            title="Close Tour"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="grid grid-cols-5 bg-[var(--surface-2)]/30 border-b border-[var(--border-subtle)] px-2 py-2 gap-1 text-center">
          {[
            { step: 1, label: "Overview", icon: BookOpen },
            { step: 2, label: "Metadata", icon: Sliders },
            { step: 3, label: "Scope", icon: CheckSquare },
            { step: 4, label: "Deliverables", icon: Layers },
            { step: 5, label: "Submit", icon: Send },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = proposalTourStep === item.step;
            const isPassed = proposalTourStep > item.step;

            return (
              <button
                key={item.step}
                onClick={() => setProposalTourStep(item.step)}
                className={`flex flex-col items-center gap-1 py-1 px-1 rounded-lg transition-all cursor-pointer ${
                  isActive
                    ? "bg-[var(--surface-1)] text-[var(--tangelo-500)] font-bold shadow-xs border border-[var(--border-subtle)]"
                    : isPassed
                    ? "text-[var(--text-primary)] hover:bg-[var(--surface-2)]"
                    : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
                }`}
              >
                <div className="flex items-center gap-1">
                  {isPassed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Icon className="h-3.5 w-3.5" />
                  )}
                  <span className="text-[10px] hidden sm:inline">{item.label}</span>
                </div>
                <div
                  className={`h-0.5 w-full rounded-full transition-all ${
                    isActive
                      ? "bg-[var(--tangelo-500)]"
                      : isPassed
                      ? "bg-emerald-500"
                      : "bg-[var(--border-subtle)]"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Step Body Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* STEP 1: Overview */}
          {proposalTourStep === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 rounded-xl bg-gradient-to-r from-[var(--tangelo-500)]/10 via-[var(--surface-2)] to-transparent border border-[var(--tangelo-500)]/20 flex items-start gap-3">
                <Lightbulb className="h-5 w-5 text-[var(--tangelo-500)] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Why Submit a Technical Research Proposal?
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    At Birtucan Software, research proposals empower engineering members to explore cutting-edge systems, validate competencies, and share technical breakthroughs through structured peer reviews.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/40 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                    <ShieldCheck className="h-4 w-4 text-[var(--tangelo-500)]" />
                    Continuous Competency
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-normal">
                    Validates expertise in Engineering, Security, Cloud Native, or AI Systems through real-world artifacts.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/40 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                    <CheckSquare className="h-4 w-4 text-[var(--tangelo-500)]" />
                    Peer & Admin Review
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-normal">
                    Assigned reviewers provide actionable feedback before research goes live to the Knowledge Library.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] flex items-center justify-between">
                <span className="font-medium">Total estimated proposal submission time:</span>
                <span className="font-mono-data font-bold text-[var(--tangelo-500)]">~3 to 5 Minutes</span>
              </div>
            </div>
          )}

          {/* STEP 2: Section A - Metadata */}
          {proposalTourStep === 2 && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-1">
                <span className="text-[10px] font-mono-data uppercase tracking-wider text-[var(--tangelo-500)] font-bold">
                  Section A
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Core Metadata & Classification
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Start with a clear, hypothesis-driven title and classify your research.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold text-[var(--text-primary)]">
                    <span>Proposal Title (Max 160 Chars)</span>
                    <span className="text-[10px] font-mono-data text-[var(--tangelo-500)]">Required</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[var(--surface-1)] border border-[var(--border-strong)] text-xs text-[var(--text-secondary)] font-mono-data">
                    e.g. Web Application Performance & Caching Optimization
                  </div>
                  <p className="text-[11px] text-[var(--text-tertiary)]">
                    Tip: Be specific and state the technical subject, framework, or architecture.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] space-y-1">
                    <span className="text-xs font-bold text-[var(--text-primary)] block">Technical Category</span>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Engineering, Architecture, Security, Cloud Native, AI Systems, Data Systems, etc.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] space-y-1">
                    <span className="text-xs font-bold text-[var(--text-primary)] block">Difficulty Rating</span>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Introductory, Intermediate, Advanced, or Expert complexity level.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Section B - Scope */}
          {proposalTourStep === 3 && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-1">
                <span className="text-[10px] font-mono-data uppercase tracking-wider text-[var(--tangelo-500)] font-bold">
                  Section B
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Research Definition & Scope Boundaries
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Define the core engineering problem and set strict boundaries to avoid scope creep.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] space-y-1.5">
                  <span className="text-xs font-bold text-[var(--text-primary)] block">Problem Statement</span>
                  <p className="text-xs text-[var(--text-secondary)] italic bg-[var(--surface-1)] p-2.5 rounded-lg border border-[var(--border-subtle)]">
                    "Page load times on mobile devices exceed 3 seconds, leading to user drop-offs during checkout and slower dashboard rendering."
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-1">
                    <span className="text-xs font-bold text-emerald-400 block">In Scope</span>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Image compression, browser caching headers, and bundle size reduction.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-1">
                    <span className="text-xs font-bold text-amber-400 block">Out of Scope</span>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Database server migration or cloud vendor changes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Section C - Deliverables */}
          {proposalTourStep === 4 && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-1">
                <span className="text-[10px] font-mono-data uppercase tracking-wider text-[var(--tangelo-500)] font-bold">
                  Section C
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Deliverable Plan & Requirements
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Every research proposal must commit to tangible engineering deliverables.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[var(--text-primary)]">
                  <span>Mandatory Deliverable Rule</span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-mono-data">
                    1 Required Minimum
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  You must include at least one mandatory deliverable of type <span className="font-semibold text-[var(--text-primary)]">Presentation Slides</span> or <span className="font-semibold text-[var(--text-primary)]">Written Document</span>.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  {[
                    { label: "Presentation Slides", req: "Mandatory Core" },
                    { label: "Written Document", req: "Mandatory Core" },
                    { label: "Code Repository", req: "Optional/Recommended" },
                    { label: "Working Prototype", req: "Optional" },
                    { label: "Cheat Sheet", req: "Optional" },
                    { label: "Performance Benchmark", req: "Optional" },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface-1)] border border-[var(--border-subtle)] text-xs">
                      <span className="font-medium text-[var(--text-primary)]">{item.label}</span>
                      <span className="text-[10px] font-mono-data text-[var(--text-tertiary)]">{item.req}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Section D - Submission & Workflow */}
          {proposalTourStep === 5 && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-1">
                <span className="text-[10px] font-mono-data uppercase tracking-wider text-[var(--tangelo-500)] font-bold">
                  Section D
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Reviewer Selection & Submission
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Select an Admin reviewer and choose how to proceed with your proposal.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                    <FileText className="h-4 w-4 text-[var(--text-secondary)]" />
                    Save Draft
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    Saves your work privately. You can return anytime to edit parameters or add resources before submitting.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-[var(--tangelo-500)]/30 bg-[var(--tangelo-500)]/10 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--tangelo-500)]">
                    <Send className="h-4 w-4" />
                    Submit for Review
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    Changes status to <span className="font-semibold text-[var(--text-primary)]">Pending Review</span> and alerts your assigned reviewer to evaluate your proposal.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-emerald-400 block">Want to try with a pre-filled sample?</span>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    We can auto-fill a complete high-quality research proposal so you can inspect all fields!
                  </p>
                </div>
                <button
                  onClick={handleTrySampleAndNavigate}
                  className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-xs font-bold text-white transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 shadow-md"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Try Sample
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--surface-2)]/60 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handlePrev}
              disabled={proposalTourStep === 1}
              className="flex-1 sm:flex-initial px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center justify-center gap-1"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {proposalTourStep < totalSteps ? (
              <button
                onClick={handleNext}
                className="w-full sm:w-auto px-5 py-2 rounded-lg bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-xs font-bold text-[var(--text-on-tangelo)] shadow-md transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                Next Step <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleTryCreation}
                className="w-full sm:w-auto px-5 py-2 rounded-lg bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-xs font-bold text-[var(--text-on-tangelo)] shadow-md transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                Create Proposal Now <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
