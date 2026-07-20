import React, { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import InterviewSourceSelector from "../components/InterviewSourceSelector";
import { generateQuestionSet } from "../services/interviewApi";
import type {
  Difficulty,
  InterviewDataSource,
  QuestionCategory,
  QuestionSet,
} from "../types";
const ALL_CATS: QuestionCategory[] = [
  "Technical",
  "HR",
  "Behavioral",
  "Resume-Based",
  "Project-Based",
  "System Design",
];
const DIFFS: Difficulty[] = ["Easy", "Medium", "Hard"];
const CAT_COLORS: Record<string, string> = {
  Technical: "bg-blue-50 text-blue-600 border-blue-100",
  HR: "bg-violet-50 text-violet-600 border-violet-100",
  Behavioral: "bg-amber-50 text-amber-600 border-amber-100",
  "Resume-Based": "bg-emerald-50 text-emerald-600 border-emerald-100",
  "Project-Based": "bg-rose-50 text-rose-600 border-rose-100",
  "System Design": "bg-cyan-50 text-cyan-600 border-cyan-100",
};
const DIFF_COLORS: Record<string, string> = {
  Easy: "bg-emerald-100 text-emerald-700",
  Medium: "bg-amber-100 text-amber-700",
  Hard: "bg-rose-100 text-rose-700",
};
export default function InterviewLearnMode() {
  const [dataSource, setDataSource] = useState<InterviewDataSource>({
    sourceType: "none",
    sourceId: "",
  });
  const [selectedCats, setSelectedCats] = useState<QuestionCategory[]>([
    "Technical",
    "HR",
    "Behavioral",
    "Resume-Based",
    "Project-Based",
  ]);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [count, setCount] = useState(12);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [qset, setQset] = useState<QuestionSet | null>(null);
  const [filterCat, setFilterCat] = useState<QuestionCategory | "All">("All");
  const [filterDiff, setFilterDiff] = useState<Difficulty | "All">("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const toggle = (c: QuestionCategory) =>
    setSelectedCats((p) =>
      p.includes(c) ? p.filter((x) => x !== c) : [...p, c],
    );
  const generate = async () => {
    if (!selectedCats.length) return setError("Select at least one category.");
    setError("");
    setLoading(true);
    try {
      const res = await generateQuestionSet({
        dataSource,
        categories: selectedCats,
        difficulty,
        questionCount: count,
      });
      if (res.status === "success") {
        setQset(res.questionSet);
        setFilterCat("All");
        setFilterDiff("All");
        setExpandedId(null);
      }
    } catch (e: any) {
      setError(
        e.response?.data?.detail ||
          "Could not generate questions. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  const visible = (qset?.questions || []).filter(
    (q) =>
      (filterCat === "All" || q.category === filterCat) &&
      (filterDiff === "All" || q.difficulty === filterDiff),
  );
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <Link
        to="/interview"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 mb-4"
      >
        <ArrowLeft size={14} /> AI Interview Center
      </Link>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
          <BookOpen className="text-blue-600" size={28} /> Learn Mode
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Generate questions with ideal answers, explanations, key points,
          mistakes, and tips.
        </p>
      </div>
      {!qset && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-5 max-w-2xl">
          <InterviewSourceSelector
            value={dataSource}
            onChange={setDataSource}
          />
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
              Question categories
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_CATS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggle(c)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${selectedCats.includes(c) ? CAT_COLORS[c] : "bg-white text-slate-400 border-slate-200"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                Difficulty
              </label>
              <select
                value={difficulty || "Mixed"}
                onChange={(e) =>
                  setDifficulty(
                    e.target.value === "Mixed"
                      ? null
                      : (e.target.value as Difficulty),
                  )
                }
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none"
              >
                <option value="Mixed">Mixed</option>
                {DIFFS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                Number of questions
              </label>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none"
              >
                {[6, 8, 10, 12, 15, 20].map((n) => (
                  <option key={n} value={n}>
                    {n} questions
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="button"
            onClick={generate}
            disabled={loading}
            className="w-full bg-blue-600 text-white font-bold px-6 py-2.5 rounded-lg text-sm hover:bg-blue-700 disabled:bg-slate-300 transition-colors flex items-center justify-center gap-2"
          >
            <Sparkles size={16} />
            {loading ? "Generating…" : "Generate question set"}
          </button>
        </div>
      )}
      {error && (
        <div className="p-4 mt-6 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 font-medium text-sm max-w-2xl">
          <AlertTriangle size={18} className="shrink-0" />
          {error}
        </div>
      )}
      {qset && (
        <div>
          <div className="flex flex-wrap items-center gap-3 justify-between mb-5 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex flex-wrap gap-2 items-center">
              <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value as any)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none"
              >
                <option value="All">All categories</option>
                {ALL_CATS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={filterDiff}
                onChange={(e) => setFilterDiff(e.target.value as any)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none"
              >
                <option value="All">All difficulties</option>
                {DIFFS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <span className="text-xs font-semibold text-slate-400">
                {visible.length} of {qset.questions.length}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setQset(null)}
                className="text-xs font-bold text-slate-500 hover:text-slate-700 px-3 py-2"
              >
                Change setup
              </button>
              <button
                type="button"
                onClick={generate}
                disabled={loading}
                className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-2 rounded-lg disabled:opacity-50"
              >
                <RefreshCw
                  size={13}
                  className={loading ? "animate-spin" : ""}
                />
                Regenerate
              </button>
            </div>
          </div>
          <div className="space-y-3">
            {visible.map((q) => {
              const open = expandedId === q.id;
              return (
                <div
                  key={q.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(open ? null : q.id)}
                    className="w-full flex items-start justify-between gap-3 p-5 text-left"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${CAT_COLORS[q.category]}`}
                        >
                          {q.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${DIFF_COLORS[q.difficulty]}`}
                        >
                          {q.difficulty}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-800 leading-relaxed">
                        {q.question}
                      </p>
                    </div>
                    {open ? (
                      <ChevronUp
                        size={18}
                        className="text-slate-400 shrink-0 mt-1"
                      />
                    ) : (
                      <ChevronDown
                        size={18}
                        className="text-slate-400 shrink-0 mt-1"
                      />
                    )}
                  </button>
                  {open && (
                    <div className="px-5 pb-5 space-y-4 border-t border-slate-100 pt-4">
                      <div>
                        <h4 className="text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center gap-1.5">
                          <CheckCircle2
                            size={13}
                            className="text-emerald-500"
                          />
                          Ideal answer
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed bg-emerald-50/60 border border-emerald-100 rounded-lg p-3">
                          {q.ideal_answer}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-700 uppercase mb-1.5">
                          Why this is asked
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {q.explanation}
                        </p>
                      </div>
                      {!!q.key_points?.length && (
                        <div>
                          <h4 className="text-xs font-bold text-slate-700 uppercase mb-1.5">
                            Key points expected
                          </h4>
                          <ul className="text-xs text-slate-600 space-y-1 list-disc pl-4 leading-relaxed">
                            {q.key_points.map((p: string, i: number) => (
                              <li key={i}>{p}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {!!q.common_mistakes?.length && (
                        <div>
                          <h4 className="text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center gap-1.5">
                            <XCircle size={13} className="text-rose-500" />
                            Common mistakes
                          </h4>
                          <ul className="text-xs text-slate-600 space-y-1 list-disc pl-4 leading-relaxed">
                            {q.common_mistakes.map((p: string, i: number) => (
                              <li key={i}>{p}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {!!q.tips?.length && (
                        <div>
                          <h4 className="text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center gap-1.5">
                            <Lightbulb size={13} className="text-amber-500" />
                            Tips
                          </h4>
                          <ul className="text-xs text-slate-600 space-y-1 list-disc pl-4 leading-relaxed">
                            {q.tips.map((p: string, i: number) => (
                              <li key={i}>{p}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {visible.length === 0 && (
              <div className="text-center py-10 text-sm text-slate-400">
                No questions match these filters.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
