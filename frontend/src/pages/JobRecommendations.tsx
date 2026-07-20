import React, { useState } from "react";
import {
  Sparkles,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  AlertTriangle,
  Loader2,
  Target,
} from "lucide-react";
import { api } from "../services/api";
import SourceSelector from "../components/SourceSelector";
import type { RecommendedJob, SourceType } from "../types";
export default function JobRecommendations() {
  const [source, setSource] = useState<{
    sourceType: SourceType;
    sourceId: string;
  } | null>(null);
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recommendations, setRecommendations] = useState<RecommendedJob[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [hasSearched, setHasSearched] = useState(false);
  const getRecommendations = async () => {
    if (!source) return setError("Choose a resume or your profile first.");
    setError("");
    setLoading(true);
    setHasSearched(true);
    try {
      const res = await api.post("/api/jobs/recommendations", {
        sourceType: source.sourceType,
        sourceId: source.sourceId,
        location,
      });
      setRecommendations(res.data.recommendations || []);
    } catch (err: any) {
      if (err.response?.status === 503) {
        setError(
          "Job search isn\u2019t configured yet \u2014 the backend needs Adzuna API credentials.",
        );
      } else {
        setError(
          err.response?.data?.detail ||
            "Could not fetch recommendations. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };
  const handleApply = async (job: RecommendedJob) => {
    try {
      await api.post("/api/jobs/track-view", { jobId: job.id, jobData: job });
    } catch {}
    window.open(job.apply_url, "_blank", "noopener,noreferrer");
  };
  const handleSave = async (job: RecommendedJob) => {
    try {
      await api.post("/api/jobs/save", { jobId: job.id, jobData: job });
      setSavedIds((prev) => new Set(prev).add(job.id));
    } catch (err: any) {
      setError(err.response?.data?.detail || "Could not save this job.");
    }
  };
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
          <Sparkles className="text-blue-600" size={26} /> Recommended for you
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Real jobs ranked by weighted match against your skills, projects,
          experience, education, and certifications.
        </p>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-8 space-y-4">
        <SourceSelector value={source} onChange={setSource} />
        <div className="flex gap-3">
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Preferred location (optional)"
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
          <button
            onClick={getRecommendations}
            disabled={loading}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2 shrink-0"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Target size={14} />
            )}
            {loading ? "Matching…" : "Get recommendations"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 mb-8 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 font-medium text-sm">
          <AlertTriangle size={18} className="shrink-0" /> {error}
        </div>
      )}

      {!hasSearched && !error && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center text-slate-400 text-sm font-medium">
          Pick a data source above and get matched against real, live job
          listings.
        </div>
      )}

      {hasSearched && !loading && recommendations.length === 0 && !error && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center text-slate-400 text-sm font-medium">
          No recommendations found. Try a different location, or add more skills
          to your resume/profile.
        </div>
      )}

      <div className="space-y-4">
        {recommendations.map((job) => (
          <div
            key={job.id}
            className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm"
          >
            <div className="flex justify-between items-start gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-bold text-slate-900">
                  {job.job_title}
                </h3>
                <p className="text-sm text-blue-600 font-semibold">
                  {job.company} • {job.location}
                </p>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  <span className="text-[10px] font-bold px-2.5 py-1 bg-slate-100 rounded-full text-slate-600">
                    {job.employment_type}
                  </span>
                  {job.salary && (
                    <span className="text-[10px] font-bold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full">
                      {job.salary}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-3 leading-relaxed line-clamp-2">
                  {job.job_description}
                </p>
                <p className="text-[11px] text-slate-500 mt-3 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {job.explanation}
                </p>
              </div>
              <div className="text-center shrink-0">
                <div className="text-3xl font-black text-emerald-600">
                  {job.match_percentage}%
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">
                  match
                </p>
              </div>
            </div>

            {!!job.missing_skills?.length && (
              <div className="flex flex-wrap gap-1 mt-3">
                {job.missing_skills.slice(0, 6).map((s, i) => (
                  <span
                    key={i}
                    className="bg-amber-50 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-md"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => handleApply(job)}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
              >
                Apply <ExternalLink size={12} />
              </button>
              <button
                onClick={() => handleSave(job)}
                className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-lg transition-colors"
              >
                {savedIds.has(job.id) ? (
                  <BookmarkCheck size={13} className="text-blue-600" />
                ) : (
                  <Bookmark size={13} />
                )}
                {savedIds.has(job.id) ? "Saved" : "Save"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
