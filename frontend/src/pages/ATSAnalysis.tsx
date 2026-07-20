import React, { useState } from "react";
import {
  Gauge,
  ShieldAlert,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  LayoutTemplate,
  Sparkles,
} from "lucide-react";
import { api } from "../services/api";
import SourceSelector from "../components/SourceSelector";
import type { ATSReport, SourceType } from "../types";
export default function ATSAnalysis() {
  const [source, setSource] = useState<{
    sourceType: SourceType;
    sourceId: string;
  } | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<ATSReport | null>(null);
  const [error, setError] = useState("");
  const runAudit = async () => {
    if (!source) return setError("Choose a resume or your profile to audit.");
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/api/ats-analysis", {
        sourceType: source.sourceType,
        sourceId: source.sourceId,
        jobDescription,
      });
      if (res.data.status === "success") setReport(res.data.report);
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Could not run the ATS audit. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          ATS optimization auditor
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Check keyword alignment, formatting risks, and get bullet-by-bullet
          improvement suggestions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <SourceSelector value={source} onChange={setSource} />
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
              Target job description (optional, improves accuracy)
            </label>
            <textarea
              rows={3}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste a job description to check keyword alignment against it…"
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 resize-none"
            />
          </div>
          <button
            onClick={runAudit}
            disabled={loading}
            className="w-full bg-slate-900 text-white font-bold px-6 py-2.5 rounded-lg text-sm hover:bg-slate-800 disabled:bg-slate-400 transition-colors"
          >
            {loading ? "Auditing…" : "Run audit"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 mb-8 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 font-medium text-sm max-w-xl">
          <AlertTriangle size={18} className="shrink-0" /> {error}
        </div>
      )}

      {report ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center h-fit">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">
              ATS score
            </h3>
            <div className="text-6xl font-black text-blue-600">
              {report.score}%
            </div>
            <p className="text-slate-500 text-xs mt-4 leading-relaxed px-4">
              How well this resume is likely to parse and rank in an applicant
              tracking system.
            </p>
          </div>
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
                <ShieldAlert className="text-rose-500" size={16} /> Missing
                keywords
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {report.missing_keywords?.length ? (
                  report.missing_keywords.map((kw, i) => (
                    <span
                      key={i}
                      className="bg-rose-50 text-rose-600 border border-rose-100 px-2.5 py-1 rounded-lg text-xs font-semibold"
                    >
                      {kw}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">None found.</p>
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <CheckCircle className="text-emerald-500" size={16} />{" "}
                  Strengths
                </h4>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed font-medium">
                  {report.strengths?.map((str, i) => (
                    <li key={i}>{str}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <AlertTriangle className="text-amber-500" size={16} />{" "}
                  Weaknesses
                </h4>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed font-medium">
                  {report.weaknesses?.map((str, i) => (
                    <li key={i}>{str}</li>
                  ))}
                </ul>
              </div>
            </div>

            {!!report.formatting_suggestions?.length && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <LayoutTemplate className="text-indigo-500" size={16} />{" "}
                  Formatting suggestions
                </h4>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed font-medium">
                  {report.formatting_suggestions.map((str, i) => (
                    <li key={i}>{str}</li>
                  ))}
                </ul>
              </div>
            )}

            {!!report.bullet_improvements?.length && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <HelpCircle className="text-blue-500" size={16} /> Suggested
                  bullet improvements
                </h4>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed font-medium">
                  {report.bullet_improvements.map((str, i) => (
                    <li key={i}>{str}</li>
                  ))}
                </ul>
              </div>
            )}

            {!!report.keyword_optimization?.length && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <Sparkles className="text-violet-500" size={16} /> Keyword
                  optimization
                </h4>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed font-medium">
                  {report.keyword_optimization.map((str, i) => (
                    <li key={i}>{str}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      ) : (
        !error && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[240px] max-w-3xl">
            <Gauge size={40} className="text-slate-300 mb-3" />
            <p className="font-medium text-sm">
              Run an audit to see your ATS score and recommendations here.
            </p>
          </div>
        )
      )}
    </div>
  );
}
