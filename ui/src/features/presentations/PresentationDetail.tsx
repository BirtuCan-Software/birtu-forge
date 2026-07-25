import { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { Video, Clock, Users, Play, CheckCircle2, GraduationCap, MessageSquare, ExternalLink, ArrowLeft } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { StatusBadge } from "../../components/Badge";
import { formatDate, formatDateTime } from "../../utils/format";
import { presentationService } from "../../services/api/presentationService";

interface PresentationDetailProps {
  presentationId: string;
}

export const PresentationDetail: FC<PresentationDetailProps> = ({ presentationId }) => {
  const {
    presentations,
    quizzes,
    currentUser,
    navigate,
    setPresentationLive,
    endPresentation,
  } = useAppStore();

  const cachedPresentation = presentations.find((p) => p.id === presentationId);
  const { data: pres, isLoading } = useQuery({
    queryKey: ["presentation", presentationId],
    queryFn: () => presentationService.getPresentationById(presentationId),
    initialData: cachedPresentation,
    staleTime: 30_000,
  });
  const quiz = pres ? quizzes.find((q) => q.presentationId === pres.id) : undefined;

  if (!pres) {
    if (isLoading) {
      return (
        <div className="space-y-6 max-w-5xl mx-auto">
          <LoadingSkeleton count={1} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <LoadingSkeleton count={2} />
            </div>
            <LoadingSkeleton count={1} />
          </div>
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
    <div className="space-y-6 max-w-5xl mx-auto">
      <button
        onClick={() => navigate("/presentations")}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors self-start"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Presentations
      </button>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono-data text-xs text-[var(--tangelo-500)] font-bold">{pres.id}</span>
            <StatusBadge status={pres.status} type="presentation" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{pres.title}</h1>
          <p className="text-xs text-[var(--text-secondary)]">Presenter: {pres.presenter?.name || "Presenter"} ({pres.presenter?.title || "Engineer"})</p>
        </div>

        <div className="flex items-center gap-3">
          {pres.meetingUrl && (
            <a
              href={pres.meetingUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow-lg"
            >
              <Video className="h-4 w-4" /> Join Video Meeting
            </a>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Agenda & Materials */}
        <div className="lg:col-span-2 space-y-6">
          {/* Agenda Panel */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
            <h3 className="text-sm font-mono-data uppercase tracking-wider text-[var(--tangelo-500)] font-bold">
              Presentation Agenda
            </h3>

            <div className="space-y-3">
              {(pres?.agenda || []).map((ag) => (
                <div
                  key={ag.id}
                  className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-[var(--text-primary)]">{ag.title}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{ag.description}</div>
                  </div>
                  <span className="font-mono-data text-[var(--text-tertiary)]">{ag.durationMinutes} mins</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quiz & Peer Feedback Callouts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Quiz Card */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-3">
              <div className="flex items-center gap-2 text-[var(--tangelo-500)]">
                <GraduationCap className="h-5 w-5" />
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Post-Showcase Assessment</h3>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {quiz ? "Take the knowledge evaluation quiz to earn competency boosts." : "Quiz draft in authoring."}
              </p>
              {quiz && (
                <button
                  onClick={() => navigate(`/assessments/quizzes/${quiz.id}/take`)}
                  className="w-full py-2 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold text-xs"
                >
                  Take Quiz Now
                </button>
              )}
            </div>

            {/* Peer Feedback Card */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-3">
              <div className="flex items-center gap-2 text-[var(--status-progress)]">
                <MessageSquare className="h-5 w-5" />
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Peer Mastery Feedback</h3>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Rate presentation clarity using the 4-level mastery rubric.
              </p>
              <button
                onClick={() => navigate(`/assessments/feedback/${pres.id}`)}
                className="w-full py-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] hover:border-[var(--tangelo-500)] font-bold text-xs text-[var(--text-primary)]"
              >
                Submit Peer Feedback
              </button>
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Session Controls */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
            <h3 className="text-xs font-mono-data uppercase tracking-wider text-[var(--text-secondary)] font-bold">
              Session Metadata
            </h3>

            <div className="space-y-2 text-xs font-mono-data">
              <div className="flex justify-between">
                <span className="text-[var(--text-tertiary)]">Starts At:</span>
                <span className="text-[var(--text-primary)]">{formatDateTime(pres.startsAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-tertiary)]">Duration:</span>
                <span className="text-[var(--text-primary)]">{pres.durationMinutes} minutes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-tertiary)]">Attendees:</span>
                <span className="text-[var(--text-primary)]">{pres.attendeeCount} registered</span>
              </div>
            </div>

            {pres.status === "live" && (
              <button
                onClick={() => endPresentation(pres.id)}
                className="w-full py-2 rounded-lg bg-[var(--status-success)] text-[#14100C] font-bold text-xs"
              >
                Complete Session & Publish Recording
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
