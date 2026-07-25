import { FC, useState, FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare, Star, Send, ArrowLeft, Loader2 } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { MasteryLevel } from "../../types";
import { presentationService } from "../../services/api/presentationService";

interface PeerFeedbackFormProps {
  presentationId: string;
}

export const PeerFeedbackForm: FC<PeerFeedbackFormProps> = ({ presentationId }) => {
  const { presentations, currentUser, submitPeerFeedback, navigate, addToast } = useAppStore();

  const cachedPresentation = presentations.find((p) => p.id === presentationId);
  const { data: pres, isLoading } = useQuery({
    queryKey: ["presentation", presentationId],
    queryFn: () => presentationService.getPresentationById(presentationId),
    initialData: cachedPresentation,
    staleTime: 30_000,
  });

  const [masteryRating, setMasteryRating] = useState<MasteryLevel>("proficient");
  const [clearAspects, setClearAspects] = useState("");
  const [improvementAspects, setImprovementAspects] = useState("");
  const [nextTopics, setNextTopics] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      submitPeerFeedback({
        presentationId: pres.id,
        userId: currentUser.id,
        userName: isAnonymous ? "Anonymous Engineer" : currentUser.name,
        masteryRating,
        clearAspects,
        improvementAspects,
        nextTopics,
        isAnonymous,
      });

      addToast("success", "Peer feedback submitted successfully!");
      navigate(`/presentations/${pres.id}`);
    } catch (err) {
      addToast("error", "Failed to submit peer feedback.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const masteryOptions: Array<{ id: MasteryLevel; label: string; desc: string }> = [
    { id: "expert", label: "Expert Mastery", desc: "Comprehensive architectural rigor & faultless technical explanation." },
    { id: "proficient", label: "Proficient", desc: "Clear technical execution with solid benchmark backing." },
    { id: "developing", label: "Developing", desc: "Good foundation but missed deeper edge-case coverage." },
    { id: "needs_work", label: "Needs Work", desc: "Major technical gaps or unclear scope boundaries." },
  ];

  if (!pres) {
    if (isLoading) {
      return (
        <div className="max-w-2xl mx-auto space-y-4 pb-12">
          <LoadingSkeleton count={1} />
          <LoadingSkeleton type="row" count={4} />
        </div>
      );
    }

    return (
      <div className="p-8 text-center text-xs text-[var(--text-secondary)]">
        Presentation details not found.
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-12">
      <button
        onClick={() => navigate(`/presentations/${pres.id}`)}
        disabled={isSubmitting}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors self-start cursor-pointer disabled:opacity-50"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Presentation
      </button>

      <div className="border-b border-[var(--border-subtle)] pb-6">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Peer Mastery Feedback</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Evaluate presentation: <span className="font-bold text-[var(--text-primary)]">{pres.title}</span> by {pres.presenter.name}.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl p-6 sm:p-8">
        {/* Mastery Rating */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-[var(--text-primary)]">
            Required Mastery Level Rating <span className="text-[var(--status-danger)]">*</span>
          </label>
          <div className="space-y-2">
            {masteryOptions.map((opt) => (
              <button
                type="button"
                key={opt.id}
                disabled={isSubmitting}
                onClick={() => setMasteryRating(opt.id)}
                className={`w-full p-3.5 rounded-xl border text-left text-xs transition-all flex flex-col gap-1 cursor-pointer disabled:opacity-50 ${
                  masteryRating === opt.id
                    ? "bg-[var(--tangelo-500)]/15 border-[var(--tangelo-500)] text-[var(--text-primary)]"
                    : "bg-[var(--surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                <div className="font-bold text-[var(--text-primary)] capitalize">{opt.label}</div>
                <div className="text-[11px] text-[var(--text-tertiary)]">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[var(--text-primary)]">What was explained clearly?</label>
          <textarea
            value={clearAspects}
            onChange={(e) => setClearAspects(e.target.value)}
            disabled={isSubmitting}
            rows={2}
            placeholder="Highlight technical insights, benchmarks, or code walk-throughs..."
            className="w-full rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] p-3 text-xs text-[var(--text-primary)] outline-none disabled:opacity-50"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[var(--text-primary)]">What should be improved?</label>
          <textarea
            value={improvementAspects}
            onChange={(e) => setImprovementAspects(e.target.value)}
            disabled={isSubmitting}
            rows={2}
            placeholder="Constructive feedback for future research..."
            className="w-full rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] p-3 text-xs text-[var(--text-primary)] outline-none disabled:opacity-50"
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <input
            type="checkbox"
            id="anonymous-toggle"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            disabled={isSubmitting}
            className="h-4 w-4 rounded bg-[var(--surface-2)] border-[var(--border-strong)] text-[var(--tangelo-500)] focus:ring-0 cursor-pointer disabled:opacity-50"
          />
          <label htmlFor="anonymous-toggle" className="text-xs text-[var(--text-secondary)] cursor-pointer">
            Submit feedback anonymously
          </label>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => navigate(`/presentations/${pres.id}`)}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-lg bg-[var(--surface-2)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2 rounded-lg bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-[var(--text-on-tangelo)] font-bold text-xs shadow-lg cursor-pointer flex items-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Submit Feedback
          </button>
        </div>
      </form>
    </div>
  );
};
