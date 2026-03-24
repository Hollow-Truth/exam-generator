"use client";

import { useState, useMemo } from "react";
import questionsDataRaw from "@/data/questions.json";
import {
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Play,
  RefreshCcw,
  XCircle,
  BookOpen,
  ArrowLeft,
  TrendingUp,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

type Question = {
  id: string;
  course: string;
  question: string;
  options: string[];
  correctAnswer: number;
};

const allQuestions = questionsDataRaw as Question[];
const PREGUNTAS_POR_EXAMEN = 20;

const CARD_GRADIENTS = [
  "bg-gradient-to-br from-blue-500/10 to-transparent border-blue-500/20 hover:border-blue-500/40",
  "bg-gradient-to-br from-violet-500/10 to-transparent border-violet-500/20 hover:border-violet-500/40",
  "bg-gradient-to-br from-emerald-500/10 to-transparent border-emerald-500/20 hover:border-emerald-500/40",
  "bg-gradient-to-br from-amber-500/10 to-transparent border-amber-500/20 hover:border-amber-500/40",
  "bg-gradient-to-br from-rose-500/10 to-transparent border-rose-500/20 hover:border-rose-500/40",
  "bg-gradient-to-br from-cyan-500/10 to-transparent border-cyan-500/20 hover:border-cyan-500/40",
  "bg-gradient-to-br from-indigo-500/10 to-transparent border-indigo-500/20 hover:border-indigo-500/40",
];

const DOT_COLORS = [
  "bg-blue-400",
  "bg-violet-400",
  "bg-emerald-400",
  "bg-amber-400",
  "bg-rose-400",
  "bg-cyan-400",
  "bg-indigo-400",
];

export default function ExamGenerator() {
  const [examStatus, setExamStatus] = useState<"idle" | "running" | "finished">("idle");
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedSubjectIdx, setSelectedSubjectIdx] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [score, setScore] = useState(0);

  const subjectsData = useMemo(() => {
    const map = new Map<string, number>();
    allQuestions.forEach((q) => {
      map.set(q.course, (map.get(q.course) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, []);

  const startExam = (course: string, idx: number) => {
    const courseQuestions = allQuestions.filter((q) => q.course === course);
    const shuffled = [...courseQuestions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, PREGUNTAS_POR_EXAMEN);
    setSelectedSubject(course);
    setSelectedSubjectIdx(idx);
    setQuestions(selected);
    setAnswers({});
    setCurrentIdx(0);
    setScore(0);
    setExamStatus("running");
  };

  const quitToDashboard = () => {
    setExamStatus("idle");
    setSelectedSubject(null);
  };

  const handleSelectOption = (qId: string, optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const nextQuestion = () => {
    if (currentIdx < questions.length - 1) setCurrentIdx(currentIdx + 1);
  };

  const prevQuestion = () => {
    if (currentIdx > 0) setCurrentIdx(currentIdx - 1);
  };

  const finishExam = () => {
    let finalScore = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correctAnswer) finalScore++;
    });
    setScore(finalScore);
    setExamStatus("finished");
  };

  // ── DASHBOARD ───────────────────────────────────────────────────────────────
  if (examStatus === "idle") {
    return (
      <div className="min-h-screen bg-zinc-950 font-sans flex flex-col">
        <header className="shrink-0 border-b border-zinc-800/60 sticky top-0 z-10 bg-zinc-950/90 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <BookOpen size={15} className="text-white" />
              </div>
              <span className="font-bold text-white text-lg tracking-tight">ExamPrep</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-zinc-500">{subjectsData.length} materias</span>
              <span className="text-zinc-700">·</span>
              <span className="font-semibold text-zinc-300 tabular-nums">
                {allQuestions.length.toLocaleString()} preguntas
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-10">
          <div className="mb-10">
            <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">
              Simulador de Exámenes
            </h1>
            <p className="text-zinc-400 text-base">
              Seleccioná una materia para comenzar. Cada examen genera{" "}
              <span className="text-zinc-300 font-semibold">{PREGUNTAS_POR_EXAMEN} preguntas</span> al azar del banco.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {subjectsData.map((subj, idx) => (
              <motion.button
                key={subj.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => startExam(subj.name, idx)}
                className={clsx(
                  "group text-left p-5 rounded-2xl border transition-all duration-200",
                  "hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/50",
                  "focus:outline-none focus:ring-2 focus:ring-blue-500/40",
                  "bg-zinc-900",
                  CARD_GRADIENTS[idx % CARD_GRADIENTS.length]
                )}
              >
                <div className="flex items-center justify-between mb-5">
                  <div className={clsx("w-2 h-2 rounded-full", DOT_COLORS[idx % DOT_COLORS.length])} />
                  <span className="text-[11px] font-semibold text-zinc-500 tabular-nums">
                    {subj.count} preguntas
                  </span>
                </div>
                <h2 className="text-sm font-semibold text-zinc-200 leading-snug mb-5 group-hover:text-white transition-colors">
                  {subj.name}
                </h2>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500 group-hover:text-zinc-300 transition-colors">
                  <Play size={11} className="fill-current" />
                  Iniciar {PREGUNTAS_POR_EXAMEN} preguntas
                </div>
              </motion.button>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // ── RESULTS ─────────────────────────────────────────────────────────────────
  if (examStatus === "finished") {
    const percentage = Math.round((score / questions.length) * 100);
    const isApproved = percentage >= 51;

    return (
      <div className="min-h-screen bg-zinc-950 font-sans">
        <header className="shrink-0 border-b border-zinc-800/60 sticky top-0 z-10 bg-zinc-950/90 backdrop-blur-sm">
          <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
            <button
              onClick={quitToDashboard}
              className="flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft size={15} />
              Dashboard
            </button>
            <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest px-3 py-1 bg-zinc-800/80 rounded-full border border-zinc-700/50">
              {selectedSubject}
            </span>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
          {/* Score card */}
          <motion.div
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-zinc-900 border border-zinc-800 rounded-3xl p-7"
          >
            <div className="flex flex-col sm:flex-row items-center gap-7">
              {/* Circle progress */}
              <div className="relative w-32 h-32 shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-zinc-800"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <motion.path
                    initial={{ strokeDasharray: "0, 100" }}
                    animate={{ strokeDasharray: `${percentage}, 100` }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className={isApproved ? "text-emerald-400" : "text-rose-400"}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-black text-white tabular-nums">{percentage}%</span>
                </div>
              </div>

              {/* Stats */}
              <div className="flex-1 w-full">
                <h2 className="text-xl font-bold text-white mb-0.5">{selectedSubject}</h2>
                <p className={clsx("text-sm font-semibold mb-5", isApproved ? "text-emerald-400" : "text-rose-400")}>
                  {isApproved ? "✓ Aprobado" : "✗ Reprobado"} — mínimo 51%
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3.5">
                    <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mb-1">Correctas</p>
                    <p className="text-2xl font-black text-white tabular-nums">
                      {score}
                      <span className="text-zinc-500 text-sm font-normal"> /{questions.length}</span>
                    </p>
                  </div>
                  <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3.5">
                    <p className="text-[10px] text-rose-400 font-bold uppercase tracking-wider mb-1">Incorrectas</p>
                    <p className="text-2xl font-black text-white tabular-nums">
                      {questions.length - score}
                      <span className="text-zinc-500 text-sm font-normal"> /{questions.length}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => startExam(selectedSubject!, selectedSubjectIdx)}
                className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-zinc-100 text-zinc-900 font-bold py-2.5 rounded-xl text-sm transition-all"
              >
                <RefreshCcw size={14} /> Reintentar
              </button>
              <button
                onClick={quitToDashboard}
                className="flex-1 flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold py-2.5 rounded-xl text-sm transition-all"
              >
                <ArrowLeft size={14} /> Cambiar materia
              </button>
            </div>
          </motion.div>

          {/* Review */}
          <div>
            <h3 className="flex items-center gap-2 text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">
              <TrendingUp size={14} className="text-blue-400" />
              Revisión detallada
            </h3>
            <div className="space-y-3">
              {questions.map((q, idx) => {
                const userAnswer = answers[q.id];
                const isCorrect = userAnswer === q.correctAnswer;
                return (
                  <div
                    key={q.id}
                    className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden"
                  >
                    <div
                      className={clsx(
                        "px-5 py-3.5 border-b flex items-start gap-3",
                        isCorrect
                          ? "border-emerald-500/20 bg-emerald-500/5"
                          : "border-rose-500/20 bg-rose-500/5"
                      )}
                    >
                      {isCorrect ? (
                        <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle size={16} className="text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider">
                          #{idx + 1}
                        </span>
                        <p className="text-sm font-medium text-zinc-200 mt-0.5 leading-snug">
                          {q.question}
                        </p>
                      </div>
                    </div>
                    <div className="p-3.5 space-y-1.5">
                      {q.options.map((opt, oIdx) => {
                        const isUserSelection = userAnswer === oIdx;
                        const isActualCorrect = q.correctAnswer === oIdx;
                        return (
                          <div
                            key={oIdx}
                            className={clsx(
                              "px-4 py-2 rounded-lg text-sm flex items-center gap-2.5 border",
                              isActualCorrect
                                ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-200 font-semibold"
                                : isUserSelection
                                ? "bg-rose-500/10 border-rose-500/25 text-rose-300"
                                : "border-zinc-800/60 text-zinc-600"
                            )}
                          >
                            <div
                              className={clsx(
                                "w-3.5 h-3.5 rounded-full border shrink-0",
                                isActualCorrect
                                  ? "border-emerald-400 bg-emerald-500/40"
                                  : isUserSelection
                                  ? "border-rose-400 bg-rose-500/40"
                                  : "border-zinc-700"
                              )}
                            />
                            {opt}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ── EXAM SESSION ─────────────────────────────────────────────────────────────
  const currentQ = questions[currentIdx];
  const progress = ((currentIdx + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="h-screen bg-zinc-950 font-sans flex flex-col overflow-hidden">
      {/* Header */}
      <header className="shrink-0 border-b border-zinc-800/60 bg-zinc-950">
        {/* Progress bar */}
        <div className="h-[3px] w-full bg-zinc-800">
          <motion.div
            className="h-full bg-blue-500"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />
        </div>
        <div className="max-w-3xl mx-auto px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={quitToDashboard}
              className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft size={15} />
            </button>
            <div>
              <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest leading-none mb-0.5">
                {selectedSubject}
              </p>
              <p className="text-sm font-bold text-white leading-none">
                {currentIdx + 1}
                <span className="text-zinc-600 font-normal"> / {questions.length}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-600 tabular-nums hidden sm:inline">
              {answeredCount}/{questions.length} respondidas
            </span>
            <button
              onClick={finishExam}
              className="text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white px-3.5 py-2 rounded-lg transition-colors"
            >
              Terminar
            </button>
          </div>
        </div>
      </header>

      {/* Content — fills remaining height exactly */}
      <main className="flex-1 flex flex-col min-h-0 max-w-3xl mx-auto w-full px-5 pt-5 pb-4">
        {/* Question + options — inner scroll if content overflows */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ.id}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.18 }}
            className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-3 pr-1"
          >
            {/* Question card */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl px-6 py-5 shrink-0">
              <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-2.5">
                Pregunta {currentIdx + 1}
              </p>
              <h2 className="text-lg font-semibold text-white leading-snug">
                {currentQ.question}
              </h2>
            </div>

            {/* Options */}
            <div className="flex flex-col gap-2 shrink-0">
              {currentQ.options.map((opt, i) => {
                const isSelected = answers[currentQ.id] === i;
                return (
                  <button
                    key={i}
                    onClick={() => handleSelectOption(currentQ.id, i)}
                    className={clsx(
                      "w-full text-left px-5 py-3.5 rounded-xl border-2 transition-all flex items-center gap-4",
                      "focus:outline-none active:scale-[0.99]",
                      isSelected
                        ? "border-blue-500 bg-blue-500/10 shadow-md shadow-blue-500/10"
                        : "border-zinc-800 bg-zinc-900 hover:border-zinc-600 hover:bg-zinc-800/60"
                    )}
                  >
                    <div
                      className={clsx(
                        "w-4.5 h-4.5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all",
                        isSelected ? "border-blue-400 bg-blue-500" : "border-zinc-600"
                      )}
                    >
                      {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                    </div>
                    <span
                      className={clsx(
                        "text-base leading-snug transition-colors",
                        isSelected ? "text-white font-semibold" : "text-zinc-300"
                      )}
                    >
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation — siempre visible, anclado al fondo */}
        <div className="shrink-0 flex items-center justify-between pt-4 mt-auto border-t border-zinc-800/50">
          <button
            onClick={prevQuestion}
            disabled={currentIdx === 0}
            className={clsx(
              "flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all",
              currentIdx === 0
                ? "opacity-0 pointer-events-none"
                : "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white"
            )}
          >
            <ChevronLeft size={17} /> Anterior
          </button>

          {/* Dot indicators */}
          <div className="flex items-center gap-1">
            {questions.map((q, i) => (
              <button
                key={i}
                onClick={() => setCurrentIdx(i)}
                className={clsx(
                  "rounded-full transition-all duration-200",
                  i === currentIdx
                    ? "w-5 h-2 bg-blue-500"
                    : answers[q.id] !== undefined
                    ? "w-2 h-2 bg-zinc-500"
                    : "w-2 h-2 bg-zinc-700 hover:bg-zinc-600"
                )}
              />
            ))}
          </div>

          {currentIdx === questions.length - 1 ? (
            <button
              onClick={finishExam}
              disabled={answeredCount < questions.length}
              className={clsx(
                "flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-sm transition-all",
                answeredCount === questions.length
                  ? "bg-blue-500 hover:bg-blue-400 text-white shadow-lg shadow-blue-500/20 hover:-translate-y-px"
                  : "bg-zinc-800 text-zinc-600 cursor-not-allowed"
              )}
            >
              Finalizar <CheckCircle2 size={15} />
            </button>
          ) : (
            <button
              onClick={nextQuestion}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-sm bg-white hover:bg-zinc-100 text-zinc-900 transition-all hover:-translate-y-px"
            >
              Siguiente <ChevronRight size={17} />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
