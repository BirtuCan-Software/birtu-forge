import { FC, useState, useEffect } from "react";
import {
  X,
  Plus,
  Minus,
  Info,
  Copy,
  Trash2,
  Play,
  HelpCircle,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { Quiz, QuizQuestion, TechnicalCategory } from "../../types";

const SYSTEM_PROMPT_TEMPLATE = `Convert my quiz into strict JSON for app paste-import.
Return ONLY valid JSON (no markdown, no comments).
Required shape:
{
  "globalDurationSeconds": null,
  "questions": [
    {
      "questionText": "question text",
      "explanation": "optional explanation shown after answering",
      "options": ["option A", "option B", "option C", "option D"],
      "correctOptionIndex": 0,
      "difficulty": "easy | medium | hard",
      "durationSeconds": 15
    }
  ]
}
Rules:
- 1 to 100 questions
- 2 to 6 options per question
- correctOptionIndex must be 0-based
- durationSeconds must be >= 5
- Use globalDurationSeconds for one timer covering the whole quiz, in seconds, or null for per-question timers
- If globalDurationSeconds is a number, per-question durationSeconds values are ignored during play
- explanation is optional (max 3000 chars)`;

interface DraftQuestion {
  questionText: string;
  explanation: string;
  options: string[];
  correctOptionIndex: number;
  difficulty: "easy" | "medium" | "hard";
  durationSeconds: number;
}

interface ProposalQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  proposalId: string;
  category: TechnicalCategory;
  quizId?: string; // If provided, we are editing this existing quiz!
}

export const ProposalQuizModal: FC<ProposalQuizModalProps> = ({
  isOpen,
  onClose,
  proposalId,
  category,
  quizId,
}) => {
  const {
    quizzes,
    createQuiz,
    updateQuiz,
    addToast,
    navigate,
    currentUser,
  } = useAppStore();

  // Mode Detection
  const isEditMode = !!quizId;
  const existingQuiz = quizId ? quizzes.find((q) => q.id === quizId) : undefined;

  // Metadata Fields
  const [title, setTitle] = useState("");
  const [maxAttempts, setMaxAttempts] = useState<number>(2);
  const [globalDurationSeconds, setGlobalDurationSeconds] = useState<number | null>(null);
  const [globalTimerInput, setGlobalTimerInput] = useState("");
  const [isPending, setIsPending] = useState(false);

  // Question Array Draft
  const [questions, setQuestions] = useState<DraftQuestion[]>([
    {
      questionText: "",
      explanation: "",
      options: ["", "", "", ""],
      correctOptionIndex: 0,
      difficulty: "medium",
      durationSeconds: 15,
    },
  ]);
  const [currentQ, setCurrentQ] = useState(0);

  // JSON Box State
  const [showJsonBox, setShowJsonBox] = useState(false);
  const [showPromptPopover, setShowPromptPopover] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Populate data when modal opens or shifts between create/edit mode
  useEffect(() => {
    if (isOpen) {
      if (isEditMode && existingQuiz) {
        setTitle(existingQuiz.title);
        setMaxAttempts(existingQuiz.maxAttempts || 2);
        setGlobalDurationSeconds(existingQuiz.globalDurationSeconds || null);
        setGlobalTimerInput(existingQuiz.globalDurationSeconds ? String(existingQuiz.globalDurationSeconds) : "");
        
        // Map questions
        if (existingQuiz.questions && existingQuiz.questions.length > 0) {
          const mapped: DraftQuestion[] = existingQuiz.questions.map((q) => ({
            questionText: q.prompt,
            explanation: q.explanation || "",
            options: q.options || ["", "", "", ""],
            correctOptionIndex: isNaN(Number(q.correctAnswer)) ? 0 : Number(q.correctAnswer),
            difficulty: q.difficulty || "medium",
            durationSeconds: q.durationSeconds || 15,
          }));
          setQuestions(mapped);
        } else {
          setQuestions([
            {
              questionText: "",
              explanation: "",
              options: ["", "", "", ""],
              correctOptionIndex: 0,
              difficulty: "medium",
              durationSeconds: 15,
            },
          ]);
        }
        setCurrentQ(0);
      } else {
        // Clear / Init state
        setTitle("");
        setMaxAttempts(2);
        setGlobalDurationSeconds(null);
        setGlobalTimerInput("");
        setQuestions([
          {
            questionText: "",
            explanation: "",
            options: ["", "", "", ""],
            correctOptionIndex: 0,
            difficulty: "medium",
            durationSeconds: 15,
          },
        ]);
        setCurrentQ(0);
      }
      setShowJsonBox(false);
      setShowPromptPopover(false);
      setJsonText("");
    }
  }, [isOpen, isEditMode, existingQuiz]);

  // Update Global Timer numerical state
  const handleGlobalTimerChange = (val: string) => {
    setGlobalTimerInput(val);
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed >= 5) {
      setGlobalDurationSeconds(parsed);
    } else {
      setGlobalDurationSeconds(null);
    }
  };

  // Copy Prompt Template
  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(SYSTEM_PROMPT_TEMPLATE);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
      addToast("success", "System prompt template copied to clipboard!");
    } catch (err) {
      addToast("error", "Failed to copy prompt template.");
    }
  };

  // Parse JSON Import
  const handleParseJson = () => {
    if (!jsonText.trim()) {
      addToast("error", "JSON input box is empty.");
      return;
    }
    try {
      const parsed = JSON.parse(jsonText);
      
      // Auto-fills
      if (parsed.title && typeof parsed.title === "string") {
        setTitle(parsed.title);
      }
      if (parsed.maxAttempts && typeof parsed.maxAttempts === "number") {
        setMaxAttempts(parsed.maxAttempts);
      }
      if (parsed.globalDurationSeconds !== undefined) {
        if (typeof parsed.globalDurationSeconds === "number") {
          setGlobalDurationSeconds(parsed.globalDurationSeconds);
          setGlobalTimerInput(String(parsed.globalDurationSeconds));
        } else {
          setGlobalDurationSeconds(null);
          setGlobalTimerInput("");
        }
      }

      if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        const loaded: DraftQuestion[] = parsed.questions.map((q: any, idx: number) => {
          if (!q.questionText || typeof q.questionText !== "string") {
            throw new Error(`Question at index ${idx + 1} is missing "questionText"`);
          }
          if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6) {
            throw new Error(`Question ${idx + 1} options must be array of 2 to 6 elements`);
          }
          if (typeof q.correctOptionIndex !== "number" || q.correctOptionIndex < 0 || q.correctOptionIndex >= q.options.length) {
            throw new Error(`Question ${idx + 1} correctOptionIndex must be between 0 and ${q.options.length - 1}`);
          }
          return {
            questionText: q.questionText,
            explanation: q.explanation || "",
            options: q.options.map((o: any) => String(o)),
            correctOptionIndex: q.correctOptionIndex,
            difficulty: (q.difficulty === "easy" || q.difficulty === "hard") ? q.difficulty : "medium",
            durationSeconds: typeof q.durationSeconds === "number" && q.durationSeconds >= 5 ? q.durationSeconds : 15,
          };
        });

        setQuestions(loaded);
        setCurrentQ(0);
        addToast("success", `Successfully imported ${loaded.length} questions from JSON!`);
        setShowJsonBox(false);
      } else {
        addToast("error", "JSON parsed successfully but found no questions array.");
      }
    } catch (err: any) {
      addToast("error", `Parse failed: ${err.message || "Invalid JSON syntax"}`);
    }
  };

  // Add Question
  const handleAddBlankQuestion = () => {
    if (questions.length >= 100) {
      addToast("error", "Maximum limit of 100 questions reached.");
      return;
    }
    const newQ: DraftQuestion = {
      questionText: "",
      explanation: "",
      options: ["", "", "", ""],
      correctOptionIndex: 0,
      difficulty: "medium",
      durationSeconds: 15,
    };
    setQuestions((prev) => [...prev, newQ]);
    setCurrentQ(questions.length);
  };

  // Delete Current Question
  const handleDeleteCurrentQuestion = () => {
    if (questions.length <= 1) return;
    const filtered = questions.filter((_, idx) => idx !== currentQ);
    setQuestions(filtered);
    setCurrentQ(Math.max(0, currentQ - 1));
  };

  // Update current active question fields
  const updateActiveQuestion = (data: Partial<DraftQuestion>) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === currentQ ? { ...q, ...data } : q))
    );
  };

  // Option text changes
  const handleOptionTextChange = (optIdx: number, val: string) => {
    const currentOpts = [...questions[currentQ].options];
    currentOpts[optIdx] = val;
    updateActiveQuestion({ options: currentOpts });
  };

  // Adjust option count
  const handleIncreaseOptions = () => {
    const currentOpts = [...questions[currentQ].options];
    if (currentOpts.length >= 6) return;
    currentOpts.push("");
    updateActiveQuestion({ options: currentOpts });
  };

  const handleDecreaseOptions = () => {
    const currentOpts = [...questions[currentQ].options];
    if (currentOpts.length <= 2) return;
    currentOpts.pop();
    let correctIdx = questions[currentQ].correctOptionIndex;
    if (correctIdx >= currentOpts.length) {
      correctIdx = currentOpts.length - 1;
    }
    updateActiveQuestion({ options: currentOpts, correctOptionIndex: correctIdx });
  };

  // Helper validation for pill visual states
  const isQuestionValid = (q: DraftQuestion) => {
    if (!q.questionText.trim()) return false;
    if (q.options.length < 2) return false;
    // Must have at least 2 non-empty options
    const nonEmptyOpts = q.options.filter((o) => o.trim() !== "");
    if (nonEmptyOpts.length < q.options.length) return false;
    if (q.correctOptionIndex < 0 || q.correctOptionIndex >= q.options.length) return false;
    if (q.explanation.length > 3000) return false;
    if (q.durationSeconds < 5) return false;
    return true;
  };

  // Overall Form Validation Rule
  const isFormValid = () => {
    if (!title.trim() || title.length > 200) return false;
    if (maxAttempts < 1) return false;
    if (globalDurationSeconds !== null && globalDurationSeconds < 5) return false;
    if (questions.length < 1 || questions.length > 100) return false;
    
    // Check every single question
    for (const q of questions) {
      if (!isQuestionValid(q)) return false;
    }
    return true;
  };

  // Submit form handler
  const handleSubmit = async (takeImmediately: boolean = false) => {
    if (!isFormValid()) {
      addToast("error", "Please fix any validation errors or incomplete questions before submitting.");
      return;
    }

    setIsPending(true);

    try {
      // Map draft questions to standard QuizQuestion format
      const formattedQuestions: QuizQuestion[] = questions.map((q, idx) => ({
        id: `q_${Date.now()}_${idx}`,
        prompt: q.questionText.trim(),
        type: "multiple_choice",
        options: q.options.map((o) => o.trim()),
        correctAnswer: String(q.correctOptionIndex),
        explanation: q.explanation.trim(),
        points: q.difficulty === "easy" ? 5 : q.difficulty === "hard" ? 15 : 10,
        subSkill: `${category} Technical Mastery`,
        difficulty: q.difficulty,
        durationSeconds: q.durationSeconds,
        updatedAt: new Date().toISOString(),
      }));

      const payload: Partial<Quiz> = {
        title: title.trim(),
        isAnonymous: false,
        maxAttempts,
        globalDurationSeconds: globalDurationSeconds,
        questions: formattedQuestions,
        passingScorePercent: 80, // Default 80% passing
        instructions: `Complete this quiz to verify your technical knowledge of the proposal requirements.`,
        category,
      };

      let finalQuizId = quizId;

      if (isEditMode && existingQuiz) {
        updateQuiz(existingQuiz.id, payload);
        addToast("success", `Quiz "${title}" updated successfully.`);
      } else {
        const newQuiz = {
          ...payload,
          id: `quiz_${Date.now()}`,
          presentationId: proposalId,
          status: "draft" as const,
          highScoreThresholdPercent: 90,
          opensAt: new Date().toISOString(),
          closesAt: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
          competencyBoostEnabled: true,
        } as Quiz;
        createQuiz(newQuiz);
        finalQuizId = newQuiz.id;
        addToast("success", `New draft quiz "${title}" created successfully.`);
      }

      onClose();

      if (takeImmediately && finalQuizId) {
        navigate(`/assessments/quizzes/${finalQuizId}/take`);
      }
    } catch (err: any) {
      addToast("error", `Submission failed: ${err.message || "Unknown error"}`);
    } finally {
      setIsPending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-4 sm:p-8 shadow-2xl z-10 text-[var(--text-primary)] transition-all flex flex-col space-y-6"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)]">
              <Sparkles className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-base font-bold tracking-tight text-[var(--text-primary)]">
                {isEditMode ? "Edit Technical Assessment" : "Technical Assessment Builder"}
              </h2>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Configure technical verification assessments with adaptive difficulty and automated scoring.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[var(--text-tertiary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 space-y-6 text-xs">
          {/* Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Quiz Title */}
            <div className="md:col-span-9 space-y-1">
              <label className="font-bold text-[var(--text-secondary)] flex items-center gap-1">
                Quiz Title <span className="text-[var(--tangelo-500)]">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, 200))}
                placeholder="e.g. API Performance & Zero-Trust Architecture"
                className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)] transition-colors"
              />
              <div className="flex justify-between text-[10px] text-[var(--text-tertiary)]">
                <span>Required field</span>
                <span>{title.length}/200</span>
              </div>
            </div>

            {/* Max Attempts */}
            <div className="md:col-span-3 space-y-1">
              <label className="font-bold text-[var(--text-secondary)]">
                Max Attempts
              </label>
              <input
                type="number"
                min={1}
                value={maxAttempts}
                onChange={(e) => setMaxAttempts(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)] transition-colors font-mono-data"
              />
            </div>
          </div>

          {/* Timing Section */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            {/* Global Timer */}
            <div className="md:col-span-12 space-y-1">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[var(--text-secondary)] flex items-center gap-1">
                  Global Quiz Timer <span className="text-[10px] font-normal text-[var(--text-tertiary)]">(Seconds)</span>
                </label>
                {globalDurationSeconds !== null && (
                  <span className="text-[10px] text-emerald-400 font-bold font-mono-data">Global Timer Active</span>
                )}
              </div>
              <input
                type="number"
                placeholder="Blank = off (per-question timing)"
                value={globalTimerInput}
                onChange={(e) => handleGlobalTimerChange(e.target.value)}
                className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)] transition-colors font-mono-data"
              />
              <p className="text-[10px] text-[var(--text-tertiary)]">
                If provided, covers the entire quiz attempt and disables individual question timers.
              </p>
            </div>
          </div>

          {/* Drawer: AI/JSON Import */}
          <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden bg-[var(--surface-2)]">
            <button
              type="button"
              onClick={() => setShowJsonBox(!showJsonBox)}
              className="w-full flex items-center justify-between p-3 font-bold text-xs bg-[var(--surface-3)] hover:bg-[var(--border-subtle)] transition-colors"
            >
              <div className="flex items-center gap-1.5 text-[var(--text-primary)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--tangelo-500)]" />
                <span>AI & JSON Import Assistant</span>
              </div>
              <span className="text-[10px] text-[var(--tangelo-500)] font-bold font-mono-data">
                {showJsonBox ? "Hide JSON Box" : "Show JSON Box"}
              </span>
            </button>

            {showJsonBox && (
              <div className="p-3.5 space-y-3 border-t border-[var(--border-subtle)] bg-[var(--surface-2)]">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1 text-[var(--text-secondary)] relative">
                    <span>Paste quiz JSON payload</span>
                    <button
                      type="button"
                      onClick={() => setShowPromptPopover(!showPromptPopover)}
                      className="p-0.5 rounded text-[var(--text-secondary)] hover:text-[var(--tangelo-500)] hover:bg-[var(--surface-3)] transition-all"
                      title="Show template prompt"
                    >
                      <Info className="h-3.5 w-3.5" />
                    </button>

                    {showPromptPopover && (
                      <div className="absolute left-0 top-6 w-72 md:w-80 z-30 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] shadow-2xl text-[10px] space-y-2 leading-relaxed">
                        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-1.5 mb-1">
                          <span className="font-bold text-[var(--tangelo-500)] font-mono-data">SYSTEM PROMPT TEMPLATE</span>
                          <button
                            type="button"
                            onClick={() => setShowPromptPopover(false)}
                            className="p-0.5 text-[var(--text-tertiary)] hover:text-white"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="text-[var(--text-secondary)] text-[9px]">
                          Copy and send this prompt to Gemini / LLM with your raw content to generate exact JSON paste format.
                        </p>
                        <button
                          type="button"
                          onClick={handleCopyPrompt}
                          className="w-full p-1.5 rounded bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold flex items-center justify-center gap-1 hover:brightness-110 active:scale-95 transition-all text-[9px]"
                        >
                          <Copy className="h-3 w-3" />
                          {copiedPrompt ? "Copied Template!" : "Copy System Prompt Template"}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={handleParseJson}
                      className="px-3 py-1 rounded bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold hover:brightness-115 active:scale-95 transition-all"
                    >
                      Parse & Import JSON
                    </button>
                  </div>
                </div>

                <textarea
                  value={jsonText}
                  onChange={(e) => setJsonText(e.target.value)}
                  placeholder="Paste JSON structure here..."
                  rows={6}
                  className="w-full rounded-lg bg-[var(--surface-1)] border border-[var(--border-strong)] p-2.5 text-[11px] font-mono-data text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)]"
                />
              </div>
            )}
          </div>

          {/* Question List Navigator */}
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-1.5">
              <h3 className="font-bold text-[var(--text-secondary)]">
                Questions ({questions.length})
              </h3>
              <button
                type="button"
                onClick={handleAddBlankQuestion}
                className="px-2.5 py-1 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold flex items-center gap-1 hover:brightness-110 active:scale-95 transition-all"
              >
                <Plus className="h-3 w-3" /> Add Question
              </button>
            </div>

            {/* Pill Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-thin">
              {questions.map((q, idx) => {
                const isActive = idx === currentQ;
                const isValid = isQuestionValid(q);

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentQ(idx)}
                    className={`h-7 min-w-7 px-2 rounded-lg flex items-center justify-center font-mono-data font-bold border transition-all ${
                      isActive
                        ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] border-[var(--tangelo-500)] ring-2 ring-[var(--tangelo-500)]/20"
                        : isValid
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
                        : "bg-[var(--surface-2)] text-[var(--text-secondary)] border-[var(--border-strong)] hover:bg-[var(--surface-3)]"
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {isValid && !isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ml-1.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Question Editor Panel */}
          {questions[currentQ] && (
            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] space-y-4">
              {/* Question Header Bar */}
              <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-[var(--border-subtle)]">
                <span className="font-bold text-[var(--tangelo-500)] font-mono-data">
                  Question {currentQ + 1} of {questions.length}
                </span>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  {/* Difficulty */}
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-[var(--text-tertiary)] font-bold">DIFFICULTY:</span>
                    <select
                      value={questions[currentQ].difficulty}
                      onChange={(e) => updateActiveQuestion({ difficulty: e.target.value as any })}
                      className="bg-[var(--surface-2)] border border-[var(--border-strong)] rounded px-1.5 py-0.5 outline-none text-[11px] font-bold"
                    >
                      <option value="easy">Easy (5 pts)</option>
                      <option value="medium">Medium (10 pts)</option>
                      <option value="hard">Hard (15 pts)</option>
                    </select>
                  </div>

                  {/* Question Timer */}
                  <div className="flex items-center gap-1 relative group">
                    <span className="text-[10px] text-[var(--text-tertiary)] font-bold">TIMER:</span>
                    <input
                      type="number"
                      min={5}
                      max={300}
                      disabled={globalDurationSeconds !== null}
                      value={globalDurationSeconds !== null ? "" : questions[currentQ].durationSeconds}
                      onChange={(e) => updateActiveQuestion({ durationSeconds: Math.max(5, parseInt(e.target.value, 10) || 5) })}
                      className="w-14 bg-[var(--surface-2)] border border-[var(--border-strong)] rounded px-1.5 py-0.5 outline-none text-[11px] text-center disabled:opacity-40 font-mono-data"
                    />
                    <span className="text-[10px] text-[var(--text-tertiary)] font-mono-data">s</span>

                    {globalDurationSeconds !== null && (
                      <div className="absolute right-0 bottom-full mb-1 hidden group-hover:block bg-black text-white text-[9px] p-1 rounded whitespace-nowrap shadow-md z-30">
                        Global timer is enabled
                      </div>
                    )}
                  </div>

                  {/* Delete Question */}
                  <button
                    type="button"
                    disabled={questions.length <= 1}
                    onClick={handleDeleteCurrentQuestion}
                    className="p-1 rounded bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-40"
                    title="Delete question"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Question Text */}
              <div className="space-y-1">
                <label className="font-bold text-[var(--text-secondary)] flex items-center gap-1">
                  Question Text <span className="text-[var(--tangelo-500)]">*</span>
                </label>
                <textarea
                  value={questions[currentQ].questionText}
                  onChange={(e) => updateActiveQuestion({ questionText: e.target.value })}
                  placeholder="Type your question prompt..."
                  rows={2}
                  className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)] transition-colors"
                />
              </div>

              {/* Explanation */}
              <div className="space-y-1">
                <label className="font-bold text-[var(--text-secondary)] flex items-center gap-1">
                  Explanation <span className="text-[10px] font-normal text-[var(--text-tertiary)]">(Optional)</span>
                </label>
                <div className="relative">
                  <textarea
                    value={questions[currentQ].explanation}
                    onChange={(e) => updateActiveQuestion({ explanation: e.target.value.slice(0, 3000) })}
                    placeholder="Explain why the correct answer is correct. This is shown after the user submits answers."
                    rows={2}
                    className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2 pb-5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)] transition-colors"
                  />
                  <div className="absolute right-2 bottom-1.5 text-[9px] text-[var(--text-tertiary)] font-mono-data">
                    {questions[currentQ].explanation.length} / 3000
                  </div>
                </div>
              </div>

              {/* Options Manager */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-bold text-[var(--text-secondary)]">
                    Answer Options
                  </label>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleDecreaseOptions}
                      disabled={questions[currentQ].options.length <= 2}
                      className="px-2 py-0.5 rounded bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[10px] text-[var(--text-secondary)] font-bold flex items-center gap-0.5 border border-[var(--border-strong)] disabled:opacity-40"
                    >
                      <Minus className="h-3 w-3" /> Option
                    </button>
                    <button
                      type="button"
                      onClick={handleIncreaseOptions}
                      disabled={questions[currentQ].options.length >= 6}
                      className="px-2 py-0.5 rounded bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[10px] text-[var(--text-secondary)] font-bold flex items-center gap-0.5 border border-[var(--border-strong)] disabled:opacity-40"
                    >
                      <Plus className="h-3 w-3" /> Option
                    </button>
                  </div>
                </div>

                {/* Option Row Items */}
                <div className="space-y-2">
                  {questions[currentQ].options.map((optVal, optIdx) => {
                    const optionLetter = String.fromCharCode(65 + optIdx);
                    const isCorrect = questions[currentQ].correctOptionIndex === optIdx;

                    return (
                      <div key={optIdx} className="flex items-center gap-2">
                        {/* Correct Answer Indicator Badge Button */}
                        <button
                          type="button"
                          onClick={() => updateActiveQuestion({ correctOptionIndex: optIdx })}
                          title={isCorrect ? "Correct answer" : "Mark as correct"}
                          className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-xs font-mono transition-all ${
                            isCorrect
                              ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-600"
                              : "bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text-secondary)] hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {optionLetter}
                        </button>

                        {/* Option Text Input */}
                        <input
                          type="text"
                          value={optVal}
                          onChange={(e) => handleOptionTextChange(optIdx, e.target.value)}
                          placeholder={`Option ${optionLetter}`}
                          className="flex-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)] transition-colors"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-6 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-bold text-[var(--text-secondary)] transition-all"
          >
            Cancel
          </button>
          
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!isFormValid() || isPending}
              onClick={() => handleSubmit(false)}
              className="px-6 py-2.5 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--surface-2)] text-xs font-bold text-[var(--text-primary)] transition-all disabled:opacity-40"
            >
              {isEditMode ? "Save Changes" : "Create as Draft"}
            </button>
            
            <button
              type="button"
              disabled={!isFormValid() || isPending}
              onClick={() => handleSubmit(true)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-xs font-bold text-white shadow-lg shadow-[var(--tangelo-500)]/20 transition-all disabled:opacity-40 active:scale-98"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              <span>{isEditMode ? "Save & Start Assessment" : "Create & Start Assessment"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
