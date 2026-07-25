import { FC, useState } from "react";
import {
  GraduationCap,
  Plus,
  Edit3,
  Trash2,
  Play,
  Sparkles,
  Clock,
} from "lucide-react";
import { Proposal, Quiz } from "../../../types";
import { useAppStore } from "../../../stores/useAppStore";
import { ProposalQuizModal } from "../ProposalQuizModal";
import { Modal } from "../../../components/Modal";

interface ProposalQuizTabProps {
  proposal: Proposal;
  quizzes: Quiz[];
  isResearcher: boolean;
}

export const ProposalQuizTab: FC<ProposalQuizTabProps> = ({
  proposal,
  quizzes,
  isResearcher,
}) => {
  const {
    publishQuiz,
    deleteQuiz,
    addToast,
    navigate,
  } = useAppStore();

  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);

  // ProposalQuizModal (Advanced Quiz Builder/Editor) state
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [quizModalQuizId, setQuizModalQuizId] = useState<string | undefined>(undefined);

  // Custom Quiz Delete Confirmation Modal state
  const [quizToDeleteId, setQuizToDeleteId] = useState<string | null>(null);

  const activeQuiz = activeQuizId
    ? quizzes.find((q) => q.id === activeQuizId)
    : quizzes.length > 0
    ? quizzes[0]
    : undefined;

  const handleOpenCreateQuiz = () => {
    setQuizModalQuizId(undefined);
    setQuizModalOpen(true);
  };

  const handleOpenEditQuiz = (qId: string) => {
    setQuizModalQuizId(qId);
    setQuizModalOpen(true);
  };

  const handleDeleteQuizClick = (qId: string) => {
    setQuizToDeleteId(qId);
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Domain Mastery Quiz Assessments
          </h3>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Technical evaluations with custom timers, AI import, and verification boost points.
          </p>
        </div>

        {isResearcher && (
          <button
            onClick={handleOpenCreateQuiz}
            className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow hover:brightness-110 active:scale-98 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Create Quiz
          </button>
        )}
      </div>

      {quizzes.length === 0 ? (
        <div className="p-8 text-center text-xs text-[var(--text-tertiary)] bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--tangelo-500)] flex items-center justify-center mx-auto">
            <GraduationCap className="h-6 w-6" />
          </div>
          <p className="font-semibold text-[var(--text-secondary)]">No verification quiz created for this proposal yet.</p>
          {isResearcher && (
            <button
              onClick={handleOpenCreateQuiz}
              className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow hover:brightness-110 transition-all cursor-pointer"
            >
              <Sparkles className="h-4 w-4" /> Open Quiz Creation Wizard
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Quiz Selector Pills */}
          {quizzes.length > 1 && (
            <div className="flex gap-2 p-1 bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] overflow-x-auto no-scrollbar">
              {quizzes.map((q) => (
                <button
                  key={q.id}
                  onClick={() => setActiveQuizId(q.id)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    activeQuiz?.id === q.id
                      ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] shadow"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {q.title}
                </button>
              ))}
            </div>
          )}

          {activeQuiz && (
            <div className="p-4 sm:p-6 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] space-y-6 shadow-sm">
              {/* Active Quiz Info Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <div className="space-y-1 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-data text-xs font-bold text-[var(--tangelo-500)]">
                      {activeQuiz.id}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono-data font-bold uppercase ${
                        activeQuiz.published
                          ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      }`}
                    >
                      {activeQuiz.published ? "Published" : "Draft"}
                    </span>
                    {activeQuiz.globalDurationSeconds && (
                      <span className="px-2 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border-strong)] text-[10px] font-mono-data text-[var(--text-secondary)] font-bold flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[var(--tangelo-500)]" />
                        {activeQuiz.globalDurationSeconds}s Global Timer
                      </span>
                    )}
                  </div>
                  <h4 className="text-base font-bold text-[var(--text-primary)]">{activeQuiz.title}</h4>
                  {activeQuiz.instructions && (
                    <p className="text-xs text-[var(--text-secondary)]">{activeQuiz.instructions}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => navigate(`/assessments/quizzes/${activeQuiz.id}/take`)}
                    className="inline-flex items-center gap-2 py-2 px-4 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold hover:brightness-110 active:scale-98 transition-all shadow cursor-pointer"
                  >
                    <Play className="h-4 w-4" /> Take Assessment
                  </button>

                  {isResearcher && (
                    <>
                      <button
                        onClick={() => handleOpenEditQuiz(activeQuiz.id)}
                        className="inline-flex items-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-bold hover:bg-[var(--surface-3)] transition-all cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit Quiz
                      </button>

                      {!activeQuiz.published && (
                        <button
                          onClick={() => {
                            publishQuiz(activeQuiz.id);
                            addToast("success", "Quiz published!");
                          }}
                          className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-all cursor-pointer shadow"
                        >
                          Publish
                        </button>
                      )}

                      <button
                        onClick={() => handleDeleteQuizClick(activeQuiz.id)}
                        className="p-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all cursor-pointer"
                        title="Delete Quiz"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Questions Read-Only Cards */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold font-mono-data uppercase tracking-wider text-[var(--text-tertiary)] flex items-center gap-2">
                    Questions Overview ({activeQuiz.questions?.length || 0})
                  </h5>
                  {isResearcher && (
                    <button
                      onClick={() => handleOpenEditQuiz(activeQuiz.id)}
                      className="inline-flex items-center gap-1 py-1 px-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-semibold hover:bg-[var(--surface-3)] transition-all cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Manage Questions
                    </button>
                  )}
                </div>

                {!activeQuiz.questions || activeQuiz.questions.length === 0 ? (
                  <p className="text-xs text-[var(--text-tertiary)] italic p-4 text-center">
                    No questions in this quiz yet. Click "Edit Quiz" to add questions or import via JSON.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activeQuiz.questions.map((q, qIdx) => (
                      <div
                        key={q.id || qIdx}
                        className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3 flex-wrap">
                          <div className="flex items-start gap-2 flex-1 min-w-0">
                            <span className="font-mono-data font-bold text-xs text-[var(--tangelo-500)] shrink-0 mt-0.5">
                              Q{qIdx + 1}.
                            </span>
                            <span className="font-bold text-xs text-[var(--text-primary)] leading-relaxed break-words">
                              {q.prompt}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 font-mono-data text-[10px]">
                            {q.difficulty && (
                              <span className="px-2 py-0.5 rounded bg-[var(--surface-3)] border border-[var(--border-subtle)] text-[var(--text-secondary)] uppercase font-bold">
                                {q.difficulty} ({q.points || 10} pts)
                              </span>
                            )}
                            {q.durationSeconds && !activeQuiz.globalDurationSeconds && (
                              <span className="px-2 py-0.5 rounded bg-[var(--surface-3)] text-[var(--text-tertiary)] flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {q.durationSeconds}s
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Options */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono-data">
                          {q.options?.map((opt, oIdx) => {
                            const isCorrect = String(oIdx) === String(q.correctAnswer) || oIdx === q.correctOptionIndex;
                            return (
                              <div
                                key={oIdx}
                                className={`p-2.5 rounded-lg border text-[11px] break-words ${
                                  isCorrect
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold"
                                    : "bg-[var(--surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]"
                                }`}
                              >
                                <span className="mr-1.5 uppercase font-bold text-[var(--text-tertiary)]">
                                  {String.fromCharCode(65 + oIdx)}.
                                </span>{" "}
                                {opt}
                              </div>
                            );
                          })}
                        </div>

                        {q.explanation && (
                          <div className="p-2.5 rounded-lg bg-[var(--surface-1)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] space-y-0.5">
                            <span className="font-bold text-[var(--tangelo-500)] font-mono-data uppercase text-[9px] block">
                              Explanation / Rationale:
                            </span>
                            <p className="leading-relaxed">{q.explanation}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Advanced ProposalQuizModal for Creation & Editing */}
      <ProposalQuizModal
        isOpen={quizModalOpen}
        onClose={() => setQuizModalOpen(false)}
        proposalId={proposal.id}
        category={proposal.category}
        quizId={quizModalQuizId}
      />

      {/* Custom Quiz Delete Confirmation Modal */}
      <Modal
        isOpen={!!quizToDeleteId}
        onClose={() => setQuizToDeleteId(null)}
        title="Delete Technical Quiz"
      >
        <div className="space-y-4 text-xs">
          <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
            Are you sure you want to permanently delete the technical quiz{" "}
            <strong className="text-[var(--text-primary)]">
              "{quizzes.find((q) => q.id === quizToDeleteId)?.title}"
            </strong>?
            This action cannot be undone and will delete all questions and history associated with it.
          </p>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <button
              onClick={() => setQuizToDeleteId(null)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                if (quizToDeleteId) {
                  deleteQuiz(quizToDeleteId);
                  addToast("success", "Quiz deleted successfully.");
                  if (activeQuizId === quizToDeleteId) {
                    setActiveQuizId(null);
                  }
                  setQuizToDeleteId(null);
                }
              }}
              className="px-4 py-2 rounded-xl bg-red-500 text-white text-xs font-bold hover:bg-red-600 transition-all shadow-md shadow-red-500/15 cursor-pointer"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

