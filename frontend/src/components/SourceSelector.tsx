import React, { useEffect, useState } from "react";
import { FileText, UserCircle2, Loader2 } from "lucide-react";
import { api } from "../services/api";
import type { FullResumeData, SourceType } from "../types";
interface SourceSelectorProps {
  value: {
    sourceType: SourceType;
    sourceId: string;
  } | null;
  onChange: (value: { sourceType: SourceType; sourceId: string }) => void;
}
export default function SourceSelector({
  value,
  onChange,
}: SourceSelectorProps) {
  const [resumes, setResumes] = useState<FullResumeData[]>([]);
  const [hasProfile, setHasProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([
      api.get("/api/resumes").catch(() => ({ data: { resumes: [] } })),
      api.get("/api/profile").catch(() => ({ data: { exists: false } })),
    ]).then(([resumeRes, profileRes]) => {
      const completed = (resumeRes.data.resumes || []).filter(
        (r: FullResumeData) => r.status === "completed",
      );
      setResumes(completed);
      setHasProfile(!!profileRes.data.exists);
      setLoading(false);
      if (!value) {
        if (completed.length > 0)
          onChange({ sourceType: "resume", sourceId: completed[0].id! });
        else if (profileRes.data.exists)
          onChange({ sourceType: "profile", sourceId: "profile" });
      }
    });
  }, []);
  if (loading) {
    return (
      <div className="flex items-center gap-2 text-xs text-slate-400 font-medium p-3">
        <Loader2 size={14} className="animate-spin" /> Loading your resumes and
        profile…
      </div>
    );
  }
  if (resumes.length === 0 && !hasProfile) {
    return (
      <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl text-amber-700 text-xs font-medium leading-relaxed">
        You don't have any completed resumes or a career profile yet. Upload a
        resume or build your profile first.
      </div>
    );
  }
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
        Use data from
      </label>
      <div className="grid grid-cols-1 gap-2">
        {resumes.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onChange({ sourceType: "resume", sourceId: r.id! })}
            className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${
              value?.sourceType === "resume" && value?.sourceId === r.id
                ? "border-blue-500 bg-blue-50"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <FileText size={16} className="text-blue-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">
                {r.candidate_name || r.fileName || "Resume"}
              </p>
              <p className="text-[10px] text-slate-400">
                {r.fileName} • uploaded{" "}
                {r.uploadedAt
                  ? new Date(r.uploadedAt).toLocaleDateString()
                  : ""}
              </p>
            </div>
          </button>
        ))}
        {hasProfile && (
          <button
            type="button"
            onClick={() =>
              onChange({ sourceType: "profile", sourceId: "profile" })
            }
            className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${value?.sourceType === "profile" ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}
          >
            <UserCircle2 size={16} className="text-emerald-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800">
                My Career Profile
              </p>
              <p className="text-[10px] text-slate-400">
                Manually built profile
              </p>
            </div>
          </button>
        )}
      </div>
    </div>
  );
}
