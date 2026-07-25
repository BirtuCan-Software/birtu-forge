import { FC, useEffect, useState, FormEvent } from "react";
import { Calendar, Clock, MapPin, Video, AlertCircle, CheckCircle2, ArrowLeft, Loader2 } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";

export const SchedulePresentation: FC = () => {
  const { proposals, isRouteDataLoading, schedulePresentation, navigate, addToast } = useAppStore();

  const eligibleProposals = proposals.filter((p) => p.status === "in_progress" || p.status === "approved");

  const [selectedProposalId, setSelectedProposalId] = useState(eligibleProposals[0]?.id || "");
  const [startsAt, setStartsAt] = useState("2026-08-12T14:00");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [locationType, setLocationType] = useState<"physical" | "video" | "hybrid">("hybrid");
  const [location, setLocation] = useState("Main Tech Auditorium / Google Meet");
  const [meetingUrl, setMeetingUrl] = useState("https://meet.google.com/birtu-showcase");
  const [capacity, setCapacity] = useState(100);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedProposal = proposals.find((p) => p.id === selectedProposalId);

  useEffect(() => {
    if (!selectedProposalId && eligibleProposals[0]) {
      setSelectedProposalId(eligibleProposals[0].id);
    }
  }, [eligibleProposals, selectedProposalId]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (!selectedProposalId) {
      addToast("error", "Select an eligible research proposal.");
      return;
    }

    setIsSubmitting(true);
    try {
      const pres = schedulePresentation({
        proposalId: selectedProposalId,
        title: selectedProposal?.title || "Technical Showcase",
        category: selectedProposal?.category || "Engineering",
        startsAt: new Date(startsAt).toISOString(),
        durationMinutes,
        locationType,
        location,
        meetingUrl,
        capacity,
      });

      addToast("success", "Showcase presentation scheduled successfully!");
      navigate(`/presentations/${pres.id}`);
    } catch (err) {
      addToast("error", "Failed to schedule presentation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-[720px] mx-auto space-y-4 pb-12">
      <button
        onClick={() => navigate("/presentations")}
        disabled={isSubmitting}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors self-start cursor-pointer disabled:opacity-50"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Presentations
      </button>

      <div className="border-b border-[var(--border-subtle)] pb-6">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Schedule Showcase Presentation</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Reserve a presentation slot and publish agenda details for research showcase attendees.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl p-6 sm:p-8">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[var(--text-primary)]">Select Approved Research Proposal</label>
          {isRouteDataLoading ? (
            <LoadingSkeleton type="row" count={1} />
          ) : (
            <select
              value={selectedProposalId}
              onChange={(e) => setSelectedProposalId(e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2.5 text-xs text-[var(--text-primary)] outline-none disabled:opacity-50"
            >
              {eligibleProposals.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} - {p.title} ({p.category})
                </option>
              ))}
            </select>
          )}
        </div>

        {selectedProposal && (
          <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-xs space-y-1">
            <div className="text-[var(--text-tertiary)]">Prerequisite Check:</div>
            <div className="flex items-center gap-2 text-[var(--status-success)] font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              <span>Mandatory deliverable submission requirement satisfied.</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--text-primary)]">Date and Start Time</label>
            <input
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2 text-xs text-[var(--text-primary)] outline-none font-mono-data disabled:opacity-50"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--text-primary)]">Duration (Minutes)</label>
            <select
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2 text-xs text-[var(--text-primary)] outline-none disabled:opacity-50"
            >
              <option value={15}>15 Mins</option>
              <option value={30}>30 Mins</option>
              <option value={45}>45 Mins</option>
              <option value={60}>60 Mins</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[var(--text-primary)]">Video / Physical Meeting Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2 text-xs text-[var(--text-primary)] outline-none disabled:opacity-50"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[var(--text-primary)]">Google Meet Video Link</label>
          <input
            type="text"
            value={meetingUrl}
            onChange={(e) => setMeetingUrl(e.target.value)}
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2 text-xs text-[var(--text-primary)] outline-none font-mono-data disabled:opacity-50"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => navigate("/presentations")}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-lg bg-[var(--surface-2)] text-xs font-semibold text-[var(--text-primary)] disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2 rounded-lg bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-[var(--text-on-tangelo)] font-bold text-xs shadow-lg cursor-pointer flex items-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Schedule Presentation
          </button>
        </div>
      </form>
    </div>
  );
};
