import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  AlertTriangle,
  MessageSquareText,
  Brain,
  ThumbsUp,
  ThumbsDown,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Award,
} from "lucide-react";
import { getMockReport } from "../services/interviewApi";
import type { InterviewReport, QuestionAnalysis } from "../types";
function Ring({
  label,
  score,
  color,
}: {
  label: string;
  score: number;
  color: string;
}) {
  const c = 2 * Math.PI * 36;
  const offset = c - (score / 100) * c;
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 80 80">
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke="#e2e8f0"
            strokeWidth="8"
            fill="none"
          />
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke={color}
            strokeWidth="8"
            fill="none"
            strokeDasharray={c}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-black text-slate-800">{score}</span>
        </div>
      </div>
      <p className="text-xs font-bold text-slate-500 mt-2 text-center">
        {label}
      </p>
    </div>
  );
}
const RATING: Record<
  string,
  {
    bg: string;
    text: string;
  }
> = {
  Strong: { bg: "bg-emerald-50 border-emerald-100", text: "text-emerald-700" },
  Adequate: { bg: "bg-amber-50 border-amber-100", text: "text-amber-700" },
  Weak: { bg: "bg-rose-50 border-rose-100", text: "text-rose-700" },
};
export default function InterviewReportPage() {
  const { reportId } = useParams<{
    reportId: string;
  }>();
  const [report, setReport] = useState<InterviewReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<number | null>(0);
  useEffect(() => {
    if (!reportId) return;
    getMockReport(reportId)
      .then((r) => setReport(r.report))
      .catch((e) =>
        setError(e.response?.data?.detail || "Could not load report."),
      )
      .finally(() => setLoading(false));
  }, [reportId]);
  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-slate-400">
        <Loader2 className="animate-spin mr-2" size={20} /> Loading…
      </div>
    );
  if (error || !report)
    return (
      <div className="p-10 max-w-2xl mx-auto">
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 text-sm">
          <AlertTriangle size={18} /> {error || "Report not found."}
        </div>
      </div>
    );
  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <Link
        to="/interview/history"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 mb-4"
      >
        <ArrowLeft size={14} /> Interview history
      </Link>
      <div className="mb-8">
        <p className="text-xs font-bold text-slate-400 uppercase mb-1">
          {report.interviewType} Interview
        </p>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900">
          {report.targetRole}
        </h1>
        <p className="text-slate-400 text-xs mt-1">
          {new Date(report.createdAt).toLocaleString()}
        </p>
      </div>
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-6">
        <div className="flex flex-wrap justify-center gap-8">
          <Ring label="Overall" score={report.overall_score} color="#2563eb" />
          <Ring
            label="Technical"
            score={report.technical_score}
            color="#0d9488"
          />
          <Ring
            label="HR / Behavioral"
            score={report.hr_behavioral_score}
            color="#7c3aed"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-2">
            <MessageSquareText size={15} className="text-blue-500" />{" "}
            Communication feedback
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            {report.communication_feedback}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-2">
            <Brain size={15} className="text-violet-500" /> Confidence
            assessment
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            {report.confidence_assessment}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
            <ThumbsUp size={15} className="text-emerald-500" /> Strengths
          </h3>
          <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed">
            {report.strengths?.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
            <ThumbsDown size={15} className="text-rose-500" /> Areas for
            improvement
          </h3>
          <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed">
            {report.areas_for_improvement?.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm mb-6">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
          <Award size={16} className="text-amber-500" /> Question-by-question
          analysis
        </h3>
        <div className="space-y-2">
          {report.question_analysis?.map((qa, i) => {
            const st = RATING[qa.rating] || RATING.Adequate;
            const open = expanded === i;
            return (
              <div key={i} className={`rounded-xl border ${st.bg}`}>
                <button
                  type="button"
                  onClick={() => setExpanded(open ? null : i)}
                  className="w-full flex items-start justify-between gap-3 p-4 text-left"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${st.text} bg-white/60`}
                      >
                        {qa.rating}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">
                        {qa.category}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-800">
                      {qa.question}
                    </p>
                  </div>
                  {open ? (
                    <ChevronUp
                      size={16}
                      className="text-slate-400 shrink-0 mt-1"
                    />
                  ) : (
                    <ChevronDown
                      size={16}
                      className="text-slate-400 shrink-0 mt-1"
                    />
                  )}
                </button>
                {open && (
                  <div className="px-4 pb-4 space-y-3 text-xs text-slate-600 leading-relaxed">
                    <div>
                      <p className="font-bold text-slate-500 uppercase text-[10px] mb-1">
                        Your answer
                      </p>
                      <p>{qa.candidate_answer}</p>
                    </div>
                    <div>
                      <p className="font-bold text-slate-500 uppercase text-[10px] mb-1">
                        Feedback
                      </p>
                      <p>{qa.feedback}</p>
                    </div>
                    <div className="bg-white/70 rounded-lg p-3">
                      <p className="font-bold text-slate-500 uppercase text-[10px] mb-1">
                        Stronger sample answer
                      </p>
                      <p>{qa.better_sample_answer}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="bg-slate-900 text-white p-5 sm:p-6 rounded-2xl shadow-sm mb-10">
        <h3 className="text-sm font-bold flex items-center gap-2 mb-3">
          <Lightbulb size={16} className="text-amber-400" /> Personalized
          learning recommendations
        </h3>
        <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4 leading-relaxed">
          {report.learning_recommendations?.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
