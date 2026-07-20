import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Inbox,
} from "lucide-react";
import { getMockHistory } from "../services/interviewApi";
import type { InterviewReportSummary } from "../types";
function scoreColor(s: number) {
  return s >= 75
    ? "text-emerald-600 bg-emerald-50"
    : s >= 50
      ? "text-amber-600 bg-amber-50"
      : "text-rose-600 bg-rose-50";
}
export default function InterviewHistory() {
  const [reports, setReports] = useState<InterviewReportSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    getMockHistory()
      .then((r) => setReports(r.reports || []))
      .catch((e) =>
        setError(e.response?.data?.detail || "Could not load history."),
      )
      .finally(() => setLoading(false));
  }, []);
  const avg = reports.length
    ? Math.round(
        reports.reduce((s, r) => s + r.overall_score, 0) / reports.length,
      )
    : 0;
  const trend = reports.slice().reverse();
  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <Link
        to="/interview"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 mb-4"
      >
        <ArrowLeft size={14} /> AI Interview Center
      </Link>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Interview history
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Review past interviews, revisit feedback, and track progress over
            time.
          </p>
        </div>
        {reports.length > 0 && (
          <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-2">
            <TrendingUp size={16} className="text-blue-500" />
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">
                Average score
              </p>
              <p className="text-sm font-black text-slate-800">{avg}/100</p>
            </div>
          </div>
        )}
      </div>
      {loading && (
        <div className="flex items-center gap-2 text-slate-400 text-sm py-10 justify-center">
          <Loader2 className="animate-spin" size={18} /> Loading…
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 text-sm">
          <AlertTriangle size={18} /> {error}
        </div>
      )}
      {!loading && !error && reports.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <Inbox size={32} className="text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600">
            No mock interviews yet
          </p>
          <Link
            to="/interview/setup"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-600 px-4 py-2 rounded-lg hover:bg-emerald-700 mt-4 transition-colors"
          >
            Start a mock interview
          </Link>
        </div>
      )}
      {trend.length > 1 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-6">
          <p className="text-xs font-bold text-slate-500 uppercase mb-3">
            Score trend
          </p>
          <div className="flex items-end gap-1.5 h-24">
            {trend.map((r) => (
              <div
                key={r.id}
                className="flex-1 rounded-t-md bg-blue-500 hover:bg-blue-600 transition-colors"
                style={{ height: `${Math.max(4, r.overall_score)}%` }}
                title={`${r.overall_score} — ${r.targetRole}`}
              />
            ))}
          </div>
        </div>
      )}
      <div className="space-y-3">
        {reports.map((r) => (
          <Link
            key={r.id}
            to={`/interview/report/${r.id}`}
            className="flex items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-300 hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${scoreColor(r.overall_score)}`}
              >
                {r.overall_score}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate">
                  {r.targetRole}
                </p>
                <p className="text-xs text-slate-400">
                  {r.interviewType} •{" "}
                  {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <ChevronRight size={18} className="text-slate-300 shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
}
