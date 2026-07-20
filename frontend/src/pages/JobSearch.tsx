import React, { useState } from "react";
import {
  Search,
  MapPin,
  Briefcase,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  AlertTriangle,
  Loader2,
  Target,
} from "lucide-react";
import { api } from "../services/api";
import SourceSelector from "../components/SourceSelector";
import type { Job, JobMatch, SourceType } from "../types";
export default function JobSearch() {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [source, setSource] = useState<{
    sourceType: SourceType;
    sourceId: string;
  } | null>(null);
  const [showSourcePicker, setShowSourcePicker] = useState(false);
  const [matchResults, setMatchResults] = useState<Record<string, JobMatch>>(
    {},
  );
  const [matchingJobId, setMatchingJobId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const runSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError("");
    setLoading(true);
    setSearched(true);
    try {
      const res = await api.post("/api/jobs/search", {
        keyword,
        location,
        experienceLevel,
        remoteOnly,
        page: 1,
      });
      setJobs(res.data.jobs || []);
    } catch (err: any) {
      if (err.response?.status === 503) {
        setError(
          "Job search isn\u2019t configured yet \u2014 the backend needs Adzuna API credentials (ADZUNA_APP_ID / ADZUNA_APP_KEY).",
        );
      } else {
        setError(
          err.response?.data?.detail || "Job search failed. Please try again.",
        );
      }
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };
  const searchExternal = (site: "linkedin" | "naukri" | "indeed") => {
    const kw = keyword.trim();
    const loc = location.trim();
    const qKw = encodeURIComponent(kw);
    const qLoc = encodeURIComponent(loc);
    let url = "";
    if (site === "linkedin") {
      url = `https://www.linkedin.com/jobs/search/?keywords=${qKw}&location=${qLoc}`;
    } else if (site === "indeed") {
      url = `https://www.indeed.com/jobs?q=${qKw}&l=${qLoc}`;
    } else {
      const slug = kw
        ? kw
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "")
        : "";
      url = `https://www.naukri.com/${slug ? slug + "-jobs" : "jobs"}?k=${qKw}${loc ? `&l=${qLoc}` : ""}`;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };
  const handleApply = async (job: Job) => {
    try {
      await api.post("/api/jobs/track-view", { jobId: job.id, jobData: job });
    } catch {}
    window.open(job.apply_url, "_blank", "noopener,noreferrer");
  };
  const handleSave = async (job: Job) => {
    try {
      await api.post("/api/jobs/save", { jobId: job.id, jobData: job });
      setSavedIds((prev) => new Set(prev).add(job.id));
    } catch (err: any) {
      setError(err.response?.data?.detail || "Could not save this job.");
    }
  };
  const runMatch = async (job: Job) => {
    if (!source) {
      setShowSourcePicker(true);
      return;
    }
    setMatchingJobId(job.id);
    try {
      const res = await api.post("/api/jobs/match", {
        sourceType: source.sourceType,
        sourceId: source.sourceId,
        jobId: job.id,
        jobData: job,
      });
      setMatchResults((prev) => ({ ...prev, [job.id]: res.data.match }));
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Could not calculate a match for this job.",
      );
    } finally {
      setMatchingJobId(null);
    }
  };
  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Job search
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Real listings from across the web. Apply opens the original posting in
          a new tab.
        </p>
      </div>

      <form
        onSubmit={runSearch}
        className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-6 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Job title or keyword"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>
          <div className="relative">
            <MapPin
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (city, state)"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          >
            <option value="">Any experience</option>
            <option value="entry">Entry level</option>
            <option value="mid">Mid level</option>
            <option value="senior">Senior</option>
          </select>
          <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={remoteOnly}
              onChange={(e) => setRemoteOnly(e.target.checked)}
              className="accent-blue-600"
            />
            Remote only
          </label>
          <button
            type="submit"
            disabled={loading}
            className="ml-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Search size={14} />
            )}
            {loading ? "Searching…" : "Search jobs"}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2 mb-6 -mt-2">
        <span className="text-[11px] font-bold text-slate-400 mr-1">
          Also search on:
        </span>
        <button
          type="button"
          onClick={() => searchExternal("linkedin")}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-200 hover:border-[#0A66C2] hover:text-[#0A66C2] text-slate-600 text-xs font-bold rounded-lg transition-colors"
        >
          LinkedIn <ExternalLink size={11} />
        </button>
        <button
          type="button"
          onClick={() => searchExternal("naukri")}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-200 hover:border-[#4A90E2] hover:text-[#4A90E2] text-slate-600 text-xs font-bold rounded-lg transition-colors"
        >
          Naukri <ExternalLink size={11} />
        </button>
        <button
          type="button"
          onClick={() => searchExternal("indeed")}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-200 hover:border-[#2557A7] hover:text-[#2557A7] text-slate-600 text-xs font-bold rounded-lg transition-colors"
        >
          Indeed <ExternalLink size={11} />
        </button>
      </div>

      {showSourcePicker && (
        <div className="bg-white p-5 rounded-2xl border border-blue-200 shadow-sm mb-6">
          <p className="text-xs font-bold text-slate-700 mb-3">
            Pick what to match jobs against:
          </p>
          <SourceSelector
            value={source}
            onChange={(v) => {
              setSource(v);
              setShowSourcePicker(false);
            }}
          />
        </div>
      )}

      {error && (
        <div className="p-4 mb-6 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 font-medium text-sm">
          <AlertTriangle size={18} className="shrink-0" /> {error}
        </div>
      )}

      {!searched && !error && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[240px]">
          <Briefcase size={40} className="text-slate-300 mb-3" />
          <p className="font-medium text-sm">
            Search above to see real job listings.
          </p>
        </div>
      )}

      {searched && !loading && jobs.length === 0 && !error && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center text-slate-400 text-sm font-medium">
          No jobs matched your search. Try a broader keyword or location.
        </div>
      )}

      <div className="space-y-4">
        {jobs.map((job) => {
          const match = matchResults[job.id];
          return (
            <div
              key={job.id}
              className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm"
            >
              <div className="flex justify-between items-start gap-3">
                <div className="min-w-0">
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
                    {job.source && (
                      <span className="text-[10px] font-bold px-2.5 py-1 bg-slate-50 text-slate-400 rounded-full">
                        via {job.source}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleSave(job)}
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors shrink-0"
                  aria-label="Save job"
                >
                  {savedIds.has(job.id) ? (
                    <BookmarkCheck size={18} className="text-blue-600" />
                  ) : (
                    <Bookmark size={18} />
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-500 mt-3 leading-relaxed line-clamp-3">
                {job.job_description}
              </p>

              {match && (
                <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl font-black text-emerald-600">
                      {match.match_percentage}%
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      match
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {match.explanation}
                  </p>
                  {!!match.missing_skills?.length && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {match.missing_skills.slice(0, 6).map((s, i) => (
                        <span
                          key={i}
                          className="bg-amber-50 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-md"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-2 mt-4">
                <button
                  onClick={() => handleApply(job)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
                >
                  Apply <ExternalLink size={12} />
                </button>
                <button
                  onClick={() => runMatch(job)}
                  disabled={matchingJobId === job.id}
                  className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
                >
                  {matchingJobId === job.id ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Target size={12} />
                  )}
                  {match ? "Re-check match" : "Check match"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
