import { FC, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { GraduationCap, Clock, CheckCircle2, XCircle, Award, ArrowLeft, ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { QuizSubmission } from "../../types";
import { quizService } from "../../services/api/quizService";

interface QuizTakingProps {
  quizId: string;
  initialStep?: "intro" | "active" | "results";
}

export const QuizTaking: FC<QuizTakingProps> = ({ quizId, initialStep }) => {
  const { quizzes, quizSubmissions, submitQuiz, navigate, presentations, proposals } = useAppStore();

  const cachedQuiz = quizzes.find((q) => q.id === quizId);
  const { data: quiz, isLoading } = useQuery({
    queryKey: ["quiz", quizId],
    queryFn: () => quizService.getQuizById(quizId),
    initialData: cachedQuiz,
    staleTime: 30_000,
  });

  // Find associated proposal ID
  const pres = quiz ? presentations.find((p) => p.id === quiz.presentationId) : undefined;
  const proposalId = pres 
    ? pres.proposalId 
    : (quiz ? proposals.find((p) => p.id === quiz.presentationId || p.id === quiz.id)?.id : undefined);

  const [step, setStep] = useState<"intro" | "active" | "results">(initialStep || "intro");
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsRemaining, setSecondsRemaining] = useState(() => (quiz ? (quiz.timeLimitMinutes || 15) * 60 : 900));
  const [submission, setSubmission] = useState<QuizSubmission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const existing = quizSubmissions.find((item) => item.quizId === quizId);
    if (existing) setSubmission(existing);
  }, [quizId, quizSubmissions]);

  // Timer Effect
  useEffect(() => {
    if (step !== "active") return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [step]);

  if (!quiz) {
    if (isLoading) {
      return (
        <div className="max-w-3xl mx-auto space-y-4">
          <LoadingSkeleton count={1} />
          <LoadingSkeleton type="metric" count={3} />
        </div>
      );
    }

    return (
      <div className="max-w-md mx-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-8 text-center space-y-4">
        <div className="h-12 w-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">Quiz Not Found</h3>
        <p className="text-xs text-[var(--text-secondary)]">
          The requested quiz may have been deleted or does not exist.
        </p>
        <button
          onClick={() => navigate("/proposals")}
          className="px-4 py-2 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold"
        >
          Return to Proposals
        </button>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIdx];

  const handleSelectAnswer = (ans: string) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: ans }));
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await submitQuiz(quiz.id, answers);
      setSubmission(res);
      setStep("results");
    } catch {
      // The shared action already reports the failure.
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {step !== "active" && (
        <button
          onClick={() => navigate(proposalId ? `/proposals/${proposalId}` : "/proposals")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors self-start mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Proposal
        </button>
      )}

      {/* Intro Screen */}
      {step === "intro" && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-8 space-y-6 text-center">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-[var(--tangelo-500)]/15 border border-[var(--tangelo-500)]/40 flex items-center justify-center text-[var(--tangelo-500)]">
            <GraduationCap className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <span className="font-mono-data text-xs text-[var(--tangelo-500)] font-bold">{quiz.id}</span>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">{quiz.title}</h1>
            <p className="text-xs text-[var(--text-secondary)] max-w-lg mx-auto">{quiz.instructions}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-lg mx-auto p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-xs font-mono-data">
            <div>
              <div className="text-[var(--text-tertiary)]">Questions</div>
              <div className="font-bold text-[var(--text-primary)]">{quiz?.questions?.length || 0}</div>
            </div>
            <div>
              <div className="text-[var(--text-tertiary)]">Time Limit</div>
              <div className="font-bold text-[var(--text-primary)]">{quiz.timeLimitMinutes || 15} Mins</div>
            </div>
            <div>
              <div className="text-[var(--text-tertiary)]">Pass Threshold</div>
              <div className="font-bold text-[var(--text-primary)]">{quiz.passingScorePercent}%</div>
            </div>
          </div>

          <div className="pt-4 flex justify-center gap-3">
            <button
              onClick={() => navigate(proposalId ? `/proposals/${proposalId}` : "/proposals")}
              className="px-4 py-2 rounded-lg bg-[var(--surface-2)] text-xs font-semibold text-[var(--text-primary)]"
            >
              Back to Proposal
            </button>
            <button
              onClick={() => setStep("active")}
              className="px-6 py-2.5 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow-lg"
            >
              Start Quiz Assessment
            </button>
          </div>
        </div>
      )}

      {/* Active Runner */}
      {step === "active" && currentQuestion && (
        <div className="space-y-6">
          {/* Top Bar Runner */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] text-xs font-mono-data">
            <span className="font-bold text-[var(--text-primary)]">
              Question {currentQuestionIdx + 1} of {quiz?.questions?.length || 0}
            </span>

            <div className="flex items-center gap-2 text-[var(--tangelo-500)] font-bold text-sm">
              <Clock className="h-4 w-4" />
              <span>{formatTimer(secondsRemaining)}</span>
            </div>
          </div>

          {/* Question Card */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-6">
            <div className="space-y-2">
              <span className="text-[10px] font-mono-data uppercase text-[var(--tangelo-500)] font-bold">
                {currentQuestion.subSkill || "General Technical Sub-Skill"} ({currentQuestion.points} pts)
              </span>
              <h2 className="text-base font-bold text-[var(--text-primary)]">{currentQuestion.prompt}</h2>
            </div>

            {/* Multiple Choice Options */}
            {currentQuestion.type === "multiple_choice" && currentQuestion.options && (
              <div className="space-y-2.5">
                {(currentQuestion.options || []).map((opt, optIdx) => {
                  const isSelected = answers[currentQuestion.id] === String(optIdx);
                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelectAnswer(String(optIdx))}
                      className={`w-full p-3.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                        isSelected
                          ? "bg-[var(--tangelo-500)]/15 border-[var(--tangelo-500)] text-[var(--text-primary)] font-semibold"
                          : "bg-[var(--surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <span>{opt}</span>
                      {isSelected && <span className="font-mono-data text-[var(--tangelo-500)]">● Selected</span>}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Short Answer Input */}
            {currentQuestion.type === "short_answer" && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={answers[currentQuestion.id] || ""}
                  onChange={(e) => handleSelectAnswer(e.target.value)}
                  placeholder="Type exact acronym or term (e.g. mTLS)..."
                  className="w-full p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] focus:border-[var(--tangelo-500)] text-xs font-mono-data text-[var(--text-primary)] outline-none"
                />
              </div>
            )}

            {/* Navigation Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
              <button
                disabled={currentQuestionIdx === 0}
                onClick={() => setCurrentQuestionIdx((p) => p - 1)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--surface-2)] disabled:opacity-40 text-xs font-semibold text-[var(--text-primary)]"
              >
                <ArrowLeft className="h-4 w-4" /> Previous
              </button>

              {currentQuestionIdx === (quiz?.questions?.length || 0) - 1 ? (
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-lg bg-[var(--status-success)] text-[#14100C] font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Submit Final Quiz
                </button>
              ) : (
                <button
                  onClick={() => setCurrentQuestionIdx((p) => p + 1)}
                  className="flex items-center gap-1 px-4 py-2 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Results Screen */}
      {step === "results" && !submission && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-8 text-center space-y-4">
          <AlertCircle className="h-8 w-8 mx-auto text-[var(--status-warning)]" />
          <h1 className="text-lg font-bold text-[var(--text-primary)]">No result is available</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Complete this quiz to generate a verified result.
          </p>
          <button
            onClick={() => setStep("intro")}
            className="px-4 py-2 bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold"
          >
            Go to quiz
          </button>
        </div>
      )}
      {step === "results" && submission && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-8 space-y-6 text-center">
          <div
            className={`h-16 w-16 mx-auto rounded-2xl flex items-center justify-center font-bold text-2xl ${
              submission.passed
                ? "bg-[var(--status-success)]/20 text-[var(--status-success)] border border-[var(--status-success)]/40"
                : "bg-[var(--status-danger)]/20 text-[var(--status-danger)] border border-[var(--status-danger)]/40"
            }`}
          >
            {submission.passed ? <CheckCircle2 className="h-8 w-8" /> : <XCircle className="h-8 w-8" />}
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              {submission.passed ? "Assessment Passed!" : "Assessment Threshold Not Met"}
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              You scored <span className="font-mono-data font-bold text-[var(--text-primary)]">{submission.scorePercent}%</span> (Passing score: {quiz.passingScorePercent}%).
            </p>
          </div>

          {submission.passed && (
            <div className="p-4 rounded-xl bg-[var(--tangelo-500)]/15 border border-[var(--tangelo-500)]/40 text-xs font-mono-data text-[var(--tangelo-500)] font-bold max-w-md mx-auto flex items-center justify-center gap-2">
              <Award className="h-5 w-5" /> Competency Boost +{submission.competencyBoostEarned} Score Awarded!
            </div>
          )}

          {/* Question Review List */}
          <div className="space-y-4 text-left pt-4 border-t border-[var(--border-subtle)]">
            <h3 className="text-xs font-mono-data uppercase tracking-wider text-[var(--text-secondary)] font-bold">
              Question Review & Explanations
            </h3>

            {(quiz?.questions || []).map((q, idx) => {
              const userAns = (submission.answers[q.id] || "").trim().toLowerCase();
              const correct = q.correctAnswer.trim().toLowerCase();
              const isCorrect = userAns === correct;

              return (
                <div key={q.id} className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--text-primary)]">Q{idx + 1}. {q.prompt}</span>
                    <span className={`font-mono-data text-[10px] uppercase font-bold ${isCorrect ? "text-[var(--status-success)]" : "text-[var(--status-danger)]"}`}>
                      {isCorrect ? "Correct" : "Incorrect"}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] italic">{q.explanation}</p>
                </div>
              );
            })}
          </div>

          <div className="pt-4 flex justify-center">
            <button
              onClick={() => navigate(proposalId ? `/proposals/${proposalId}` : "/proposals")}
              className="px-6 py-2.5 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold"
            >
              Return to Proposal
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
