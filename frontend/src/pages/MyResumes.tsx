import React, { useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  FileText,
  Trash2,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { api } from "../services/api";
import type { FullResumeData } from "../types";
const POLL_INTERVAL_MS = 2500;
const STATUS_META: Record<
  string,
  {
    label: string;
    color: string;
    icon: React.ReactNode;
  }
> = {
  pending: {
    label: "Queued",
    color: "bg-slate-100 text-slate-600",
    icon: <Clock size={12} />,
  },
  processing: {
    label: "Parsing…",
    color: "bg-blue-50 text-blue-600",
    icon: <Loader2 size={12} className="animate-spin" />,
  },
  completed: {
    label: "Ready",
    color: "bg-emerald-50 text-emerald-600",
    icon: <CheckCircle2 size={12} />,
  },
  failed: {
    label: "Failed",
    color: "bg-rose-50 text-rose-600",
    icon: <XCircle size={12} />,
  },
};
export default function MyResumes() {
  const [resumes, setResumes] = useState<FullResumeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const pollTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const fetchResumes = async () => {
    try {
      const res = await api.get("/api/resumes");
      setResumes(res.data.resumes || []);
      return res.data.resumes || [];
    } catch (err) {
      console.error("[MyResumes] failed to fetch:", err);
      return [];
    }
  };
  useEffect(() => {
    fetchResumes().finally(() => setLoading(false));
    return () => {
      if (pollTimer.current) clearInterval(pollTimer.current);
    };
  }, []);
  useEffect(() => {
    const hasPending = resumes.some(
      (r) => r.status === "pending" || r.status === "processing",
    );
    if (hasPending && !pollTimer.current) {
      pollTimer.current = setInterval(async () => {
        const updated = await fetchResumes();
        const stillPending = updated.some(
          (r: FullResumeData) =>
            r.status === "pending" || r.status === "processing",
        );
        if (!stillPending && pollTimer.current) {
          clearInterval(pollTimer.current);
          pollTimer.current = null;
        }
      }, POLL_INTERVAL_MS);
    }
  }, [resumes]);
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const ext = file.name.toLowerCase().split(".").pop();
    if (ext !== "pdf" && ext !== "docx") {
      setError("Only .pdf and .docx files are supported.");
      return;
    }
    setError("");
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    try {
      await api.post("/api/resumes", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await fetchResumes();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Upload failed. Please try again.",
      );
    } finally {
      setUploading(false);
    }
  };
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this resume? This cannot be undone.")) return;
    try {
      await api.delete(`/api/resumes/${id}`);
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.detail || "Could not delete this resume.");
    }
  };
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            My Resumes
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Upload, manage, and track every resume you've added — PDF or Word.
          </p>
        </div>
        <label
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-bold text-sm text-white bg-blue-600 hover:bg-blue-500 shadow-sm transition-colors shrink-0 ${uploading ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
        >
          {uploading ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <UploadCloud size={15} />
          )}
          {uploading ? "Uploading…" : "Upload resume"}
          <input
            type="file"
            accept=".pdf,.docx"
            className="hidden"
            disabled={uploading}
            onChange={handleFileSelect}
          />
        </label>
      </div>

      {error && (
        <div className="p-4 mb-6 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 font-medium text-sm">
          <AlertTriangle size={18} className="shrink-0" /> {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 text-slate-400 text-sm font-medium flex flex-col items-center gap-2">
          <Loader2 size={24} className="animate-spin" /> Loading your resumes…
        </div>
      ) : resumes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[260px]">
          <FileText size={40} className="text-slate-300 mb-3" />
          <p className="font-medium text-sm">
            No resumes yet — upload a PDF or Word document to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {resumes.map((r) => {
            const meta = STATUS_META[r.status || "pending"];
            const isOpen = expanded === r.id;
            return (
              <div
                key={r.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
              >
                <div className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                    <FileText size={18} className="text-blue-600" />
                  </div>
                  <div
                    className="min-w-0 flex-1 cursor-pointer flex items-center gap-2"
                    onClick={() =>
                      r.status === "completed" &&
                      setExpanded(isOpen ? null : r.id!)
                    }
                  >
                    {r.status === "completed" &&
                      (isOpen ? (
                        <ChevronUp
                          size={14}
                          className="text-slate-400 shrink-0"
                        />
                      ) : (
                        <ChevronDown
                          size={14}
                          className="text-slate-400 shrink-0"
                        />
                      ))}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">
                        {r.candidate_name || r.fileName}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {r.fileName} • {r.fileType?.toUpperCase()} • uploaded{" "}
                        {r.uploadedAt
                          ? new Date(r.uploadedAt).toLocaleDateString()
                          : ""}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${meta.color}`}
                  >
                    {meta.icon} {meta.label}
                  </span>
                  <button
                    onClick={() => handleDelete(r.id!)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                    aria-label="Delete resume"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                {r.status === "failed" && r.errorDetails && (
                  <div className="px-4 pb-4 text-xs text-rose-600 font-medium">
                    {r.errorDetails}
                  </div>
                )}
                {isOpen && r.status === "completed" && (
                  <div className="border-t border-slate-100 p-5 bg-slate-50 space-y-5">
                    {r.contact && Object.values(r.contact).some(Boolean) && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                          Contact
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 font-medium">
                          {r.contact.email && <span>{r.contact.email}</span>}
                          {r.contact.phone && <span>{r.contact.phone}</span>}
                          {r.contact.linkedin && (
                            <span>{r.contact.linkedin}</span>
                          )}
                          {r.contact.github && <span>{r.contact.github}</span>}
                          {r.contact.portfolio && (
                            <span>{r.contact.portfolio}</span>
                          )}
                          {r.contact.address && (
                            <span>{r.contact.address}</span>
                          )}
                        </div>
                      </div>
                    )}

                    {r.professional_summary && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                          Professional summary
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {r.professional_summary}
                        </p>
                      </div>
                    )}

                    {!!r.technical_skills?.length && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                          Technical skills
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {r.technical_skills.map((s, i) => (
                            <span
                              key={i}
                              className="bg-white border border-slate-200 px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-600"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {!!r.soft_skills?.length && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                          Soft skills
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {r.soft_skills.map((s, i) => (
                            <span
                              key={i}
                              className="bg-white border border-slate-200 px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-600"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {!!r.work_experience?.length && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                          Work experience
                        </p>
                        <div className="space-y-2.5">
                          {r.work_experience.map((exp, i) => (
                            <div
                              key={i}
                              className="bg-white p-3 rounded-lg border border-slate-100"
                            >
                              <p className="text-xs font-bold text-slate-800">
                                {exp.role}
                                {exp.company && ` — ${exp.company}`}
                              </p>
                              {exp.duration && (
                                <p className="text-[10px] text-slate-400 mt-0.5">
                                  {exp.duration}
                                </p>
                              )}
                              {exp.summary && (
                                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                  {exp.summary}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {!!r.projects?.length && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                          Projects ({r.projects.length})
                        </p>
                        <div className="space-y-2.5">
                          {r.projects.map((proj, i) => (
                            <div
                              key={i}
                              className="bg-white p-3 rounded-lg border border-slate-100"
                            >
                              <p className="text-xs font-bold text-slate-800">
                                {proj.title}
                              </p>
                              {proj.description && (
                                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                  {proj.description}
                                </p>
                              )}
                              {!!proj.technologies_used?.length && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {proj.technologies_used.map((t, j) => (
                                    <span
                                      key={j}
                                      className="bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-[10px] font-bold text-slate-500"
                                    >
                                      {t}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {(proj.github_link || proj.live_demo) && (
                                <div className="flex gap-3 mt-1.5 text-[10px] font-semibold">
                                  {proj.github_link && (
                                    <a
                                      href={proj.github_link}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:underline"
                                    >
                                      GitHub
                                    </a>
                                  )}
                                  {proj.live_demo && (
                                    <a
                                      href={proj.live_demo}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:underline"
                                    >
                                      Live demo
                                    </a>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {!!r.education?.length && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                          Education
                        </p>
                        <div className="space-y-1.5">
                          {r.education.map((ed, i) => (
                            <div key={i} className="text-xs text-slate-600">
                              <span className="font-bold text-slate-800">
                                {ed.degree}
                              </span>
                              {ed.institution && ` — ${ed.institution}`}
                              {ed.year && (
                                <span className="text-slate-400">
                                  {" "}
                                  • {ed.year}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {!!r.certifications?.length && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                          Certifications
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {r.certifications.map((c, i) => (
                            <span
                              key={i}
                              className="bg-white border border-slate-200 px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-600"
                            >
                              {c}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {!!r.languages?.length && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                          Languages
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {r.languages.map((l, i) => (
                            <span
                              key={i}
                              className="bg-white border border-slate-200 px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-600"
                            >
                              {l}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {!!r.achievements?.length && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                          Achievements
                        </p>
                        <ul className="text-xs text-slate-600 space-y-1 list-disc pl-4 leading-relaxed">
                          {r.achievements.map((a, i) => (
                            <li key={i}>{a}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
