import React, { useState } from "react";
import {
  Target,
  BookOpen,
  Award,
  ListOrdered,
  AlertTriangle,
  Map,
} from "lucide-react";
import { api } from "../services/api";
import SourceSelector from "../components/SourceSelector";
import type { SkillGapReport, SourceType } from "../types";
export default function SkillGapAnalysis() {
  const [source, setSource] = useState<{
    sourceType: SourceType;
    sourceId: string;
  } | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<SkillGapReport | null>(null);
  const [error, setError] = useState("");
  const runAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!source) return setError("Choose a resume or your profile first.");
    if (!jobDescription.trim())
      return setError("Paste a job description to compare against.");
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/api/skill-gap", {
        sourceType: source.sourceType,
        sourceId: source.sourceId,
        jobDescription,
      });
      if (res.data.status === "success") setReport(res.data.report);
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Could not run the skill gap analysis. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Skill gap analysis
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Compare your resume or profile against a target role and get a
          prioritized roadmap to close the gap.
        </p>
      </div>

      <form
        onSubmit={runAnalysis}
        className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 mb-8 max-w-2xl"
      >
        <SourceSelector value={source} onChange={setSource} />
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
            Target job description
          </label>
          <textarea
            rows={5}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            required
            placeholder="Paste the job description you're targeting…"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 resize-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-slate-900 text-white font-bold px-6 py-2.5 rounded-lg text-sm hover:bg-slate-800 disabled:bg-slate-400 transition-colors"
        >
          {loading ? "Analyzing…" : "Analyze skill gap"}
        </button>
      </form>

      {error && (
        <div className="p-4 mb-8 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 font-medium text-sm max-w-2xl">
          <AlertTriangle size={18} className="shrink-0" /> {error}
        </div>
      )}

      {report && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
              <Target className="text-rose-500" size={16} /> Missing skills
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {report.missing_skills?.map((s, i) => (
                <span
                  key={i}
                  className="bg-rose-50 text-rose-600 border border-rose-100 px-2.5 py-1 rounded-lg text-xs font-semibold"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
              <BookOpen className="text-blue-500" size={16} /> Technologies to
              learn
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {report.technologies_to_learn?.map((s, i) => (
                <span
                  key={i}
                  className="bg-blue-50 text-blue-600 border border-blue-100 px-2.5 py-1 rounded-lg text-xs font-semibold"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
              <Award className="text-amber-500" size={16} /> Certification
              suggestions
            </h4>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed font-medium">
              {report.certification_suggestions?.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
              <ListOrdered className="text-emerald-500" size={16} /> Priority
              recommendations
            </h4>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed font-medium">
              {report.priority_recommendations?.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>

          {!!report.learning_roadmap?.length && (
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                <Map className="text-violet-500" size={16} /> Learning roadmap
              </h4>
              <div className="space-y-4">
                {report.learning_roadmap.map((step, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-violet-100 text-violet-700 text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {step.step}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
