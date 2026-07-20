import React, { useEffect, useState } from "react";
import {
  Bookmark,
  Eye,
  ExternalLink,
  Trash2,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { api } from "../services/api";
import type { Job } from "../types";
export default function SavedJobs() {
  const [tab, setTab] = useState<"saved" | "viewed">("saved");
  const [saved, setSaved] = useState<any[]>([]);
  const [viewed, setViewed] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fetchAll = () => {
    Promise.all([
      api.get("/api/jobs/saved").catch(() => ({ data: { saved_jobs: [] } })),
      api.get("/api/jobs/viewed").catch(() => ({ data: { viewed_jobs: [] } })),
    ]).then(([s, v]) => {
      setSaved(s.data.saved_jobs || []);
      setViewed(v.data.viewed_jobs || []);
      setLoading(false);
    });
  };
  useEffect(fetchAll, []);
  const unsave = async (jobId: string) => {
    try {
      await api.delete(`/api/jobs/saved/${jobId}`);
      setSaved((prev) => prev.filter((s) => s.jobId !== jobId));
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Could not remove this saved job.",
      );
    }
  };
  const removeViewed = async (viewId: string) => {
    try {
      await api.delete(`/api/jobs/viewed/${viewId}`);
      setViewed((prev) => prev.filter((v) => v.id !== viewId));
    } catch (err: any) {
      setError(err.response?.data?.detail || "Could not remove this entry.");
    }
  };
  const handleApply = (job: Job) =>
    window.open(job.apply_url, "_blank", "noopener,noreferrer");
  if (loading) {
    return (
      <div className="p-10 flex items-center justify-center text-slate-400 text-sm font-medium gap-2">
        <Loader2 size={20} className="animate-spin" /> Loading…
      </div>
    );
  }
  const items = tab === "saved" ? saved : viewed;
  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Saved & viewed jobs
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Jobs you've bookmarked or recently opened.
        </p>
      </div>

      <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-xl w-fit">
        <button
          onClick={() => setTab("saved")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${tab === "saved" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}
        >
          <Bookmark size={13} /> Saved ({saved.length})
        </button>
        <button
          onClick={() => setTab("viewed")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${tab === "viewed" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}
        >
          <Eye size={13} /> Viewed ({viewed.length})
        </button>
      </div>

      {error && (
        <div className="p-4 mb-6 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 font-medium text-sm">
          <AlertTriangle size={18} className="shrink-0" /> {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center text-slate-400 text-sm font-medium">
          {tab === "saved" ? "No saved jobs yet." : "No viewed jobs yet."}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((entry: any) => (
            <div
              key={entry.id}
              className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900">
                  {entry.jobData?.job_title}
                </h3>
                <p className="text-xs text-blue-600 font-semibold">
                  {entry.jobData?.company} • {entry.jobData?.location}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {tab === "saved"
                    ? `Saved ${new Date(entry.savedAt).toLocaleDateString()}`
                    : `Viewed ${new Date(entry.viewedAt).toLocaleString()}`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleApply(entry.jobData)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-colors"
                >
                  Apply <ExternalLink size={11} />
                </button>
                <button
                  onClick={() =>
                    tab === "saved"
                      ? unsave(entry.jobId)
                      : removeViewed(entry.id)
                  }
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  aria-label="Remove"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
