import React, { useEffect, useState } from "react";
import {
  FileText,
  UserCircle2,
  Wand2,
  ClipboardList,
  Briefcase,
  Loader2,
} from "lucide-react";
import { api } from "../services/api";
import type {
  FullResumeData,
  InterviewDataSource,
  TailoredVersion,
} from "../types";
interface Props {
  value: InterviewDataSource;
  onChange: (v: InterviewDataSource) => void;
  showJobDescriptionField?: boolean;
  showTargetRoleField?: boolean;
}
export default function InterviewSourceSelector({
  value,
  onChange,
  showJobDescriptionField = true,
  showTargetRoleField = true,
}: Props) {
  const [resumes, setResumes] = useState<FullResumeData[]>([]);
  const [tailored, setTailored] = useState<TailoredVersion[]>([]);
  const [hasProfile, setHasProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([
      api.get("/api/resumes").catch(() => ({ data: { resumes: [] } })),
      api.get("/api/profile").catch(() => ({ data: { exists: false } })),
      api
        .get("/api/tailor-resume/history")
        .catch(() => ({ data: { versions: [] } })),
    ]).then(([r, p, t]) => {
      setResumes(
        (r.data.resumes || []).filter(
          (x: FullResumeData) => x.status === "completed",
        ),
      );
      setHasProfile(!!p.data.exists);
      setTailored(t.data.versions || []);
      setLoading(false);
    });
  }, []);
  const sel = (patch: Partial<InterviewDataSource>) =>
    onChange({ ...value, ...patch });
  if (loading)
    return (
      <div className="flex items-center gap-2 text-xs text-slate-400 p-3">
        <Loader2 size={14} className="animate-spin" /> Loading…
      </div>
    );
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
          Base context on
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {resumes.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => sel({ sourceType: "resume", sourceId: r.id! })}
              className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${value.sourceType === "resume" && value.sourceId === r.id ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}
            >
              <FileText size={16} className="text-blue-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">
                  {r.candidate_name || r.fileName || "Resume"}
                </p>
                <p className="text-[10px] text-slate-400">Uploaded resume</p>
              </div>
            </button>
          ))}
          {hasProfile && (
            <button
              type="button"
              onClick={() =>
                sel({ sourceType: "profile", sourceId: "profile" })
              }
              className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${value.sourceType === "profile" ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}
            >
              <UserCircle2 size={16} className="text-emerald-600 shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-800">
                  My Career Profile
                </p>
                <p className="text-[10px] text-slate-400">
                  Manually built profile
                </p>
              </div>
            </button>
          )}
          {tailored.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() =>
                sel({ sourceType: "tailored_resume", sourceId: v.id })
              }
              className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${value.sourceType === "tailored_resume" && value.sourceId === v.id ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}
            >
              <Wand2 size={16} className="text-violet-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">
                  {v.versionLabel}
                </p>
                <p className="text-[10px] text-slate-400">Tailored resume</p>
              </div>
            </button>
          ))}
          <button
            type="button"
            onClick={() => sel({ sourceType: "none", sourceId: "" })}
            className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${value.sourceType === "none" ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}
          >
            <Briefcase size={16} className="text-slate-500 shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-800">
                No resume / profile
              </p>
              <p className="text-[10px] text-slate-400">
                Use only role &amp; job description
              </p>
            </div>
          </button>
        </div>
      </div>
      {showTargetRoleField && (
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
            Target role (optional)
          </label>
          <input
            type="text"
            value={value.targetRole || ""}
            onChange={(e) => sel({ targetRole: e.target.value })}
            placeholder="e.g. Software Engineer, Data Scientist"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>
      )}
      {showJobDescriptionField && (
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-1.5">
            <ClipboardList size={12} /> Job description (optional)
          </label>
          <textarea
            rows={4}
            value={value.jobDescription || ""}
            onChange={(e) => sel({ jobDescription: e.target.value })}
            placeholder="Paste a job description to tailor questions…"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 resize-none"
          />
        </div>
      )}
    </div>
  );
}
