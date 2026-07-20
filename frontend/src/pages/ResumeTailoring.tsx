import React, { useEffect, useState } from "react";
import {
  Wand2,
  Download,
  Trash2,
  AlertTriangle,
  Loader2,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { api } from "../services/api";
import SourceSelector from "../components/SourceSelector";
import type { SourceType, TailoredVersion } from "../types";
export default function ResumeTailoring() {
  const [source, setSource] = useState<{
    sourceType: SourceType;
    sourceId: string;
  } | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [versionLabel, setVersionLabel] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [versions, setVersions] = useState<TailoredVersion[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const fetchVersions = () => {
    api
      .get("/api/tailor-resume/history")
      .then((res) => setVersions(res.data.versions || []))
      .catch(() => {});
  };
  useEffect(() => {
    fetchVersions();
  }, []);
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!source)
      return setError("Choose a resume or your profile as the data source.");
    if (!jobDescription.trim())
      return setError("Paste a job description first.");
    setError("");
    setLoading(true);
    try {
      await api.post("/api/tailor-resume", {
        sourceType: source.sourceType,
        sourceId: source.sourceId,
        jobDescription,
        companyName,
        versionLabel: versionLabel || companyName,
      });
      fetchVersions();
      setJobDescription("");
      setVersionLabel("");
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Could not generate a tailored resume. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this tailored resume version?")) return;
    try {
      await api.delete(`/api/tailor-resume/${id}`);
      setVersions((prev) => prev.filter((v) => v.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.detail || "Could not delete this version.");
    }
  };
  const downloadPdf = async (id: string, label: string) => {
    try {
      const res = await api.get(`/api/tailor-resume/${id}/pdf`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(
        new Blob([res.data], { type: "application/pdf" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `resume_${label.replace(/\s+/g, "_")}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError("Could not download the PDF. Please try again.");
    }
  };
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Resume tailoring
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Paste a job description — we'll rewrite your summary, experience, and
          project bullets to align with it, using only what's genuinely in your
          data.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 md:gap-8">
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 h-fit"
        >
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-start gap-2 font-medium text-xs">
              <AlertTriangle size={15} className="mt-0.5 shrink-0" /> {error}
            </div>
          )}
          <SourceSelector value={source} onChange={setSource} />
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
              Company (optional)
            </label>
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Stripe"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
              Version label (optional)
            </label>
            <input
              value={versionLabel}
              onChange={(e) => setVersionLabel(e.target.value)}
              placeholder="e.g. Backend Engineer @ Stripe"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
              Job description
            </label>
            <textarea
              rows={8}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              required
              placeholder="Paste the job description here…"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 resize-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-xs font-bold shadow-sm hover:bg-blue-500 disabled:bg-slate-300 transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Wand2 size={14} />
            )}
            {loading ? "Tailoring…" : "Generate tailored resume"}
          </button>
        </form>

        <div className="lg:col-span-3 space-y-3">
          <h3 className="text-sm font-bold text-slate-700 px-1">
            Saved versions ({versions.length})
          </h3>
          {versions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center text-slate-400 text-sm font-medium flex flex-col items-center gap-2">
              <FileText size={32} className="text-slate-300" />
              Generate your first tailored resume to see it here.
            </div>
          ) : (
            versions.map((v) => {
              const isOpen = expanded === v.id;
              return (
                <div
                  key={v.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                >
                  <div className="p-4 flex items-center gap-3">
                    <button
                      onClick={() => setExpanded(isOpen ? null : v.id)}
                      className="flex-1 min-w-0 text-left flex items-center gap-3"
                    >
                      {isOpen ? (
                        <ChevronUp
                          size={15}
                          className="text-slate-400 shrink-0"
                        />
                      ) : (
                        <ChevronDown
                          size={15}
                          className="text-slate-400 shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">
                          {v.versionLabel}
                        </p>
                        <p className="text-xs text-slate-400">
                          {new Date(v.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </button>
                    <button
                      onClick={() => downloadPdf(v.id, v.versionLabel)}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors shrink-0"
                      aria-label="Download PDF"
                    >
                      <Download size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(v.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                      aria-label="Delete version"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  {isOpen && (
                    <div className="border-t border-slate-100 p-5 bg-slate-50 space-y-4">
                      {v.tailored_data.professional_summary && (
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">
                            Summary
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {v.tailored_data.professional_summary}
                          </p>
                        </div>
                      )}
                      {!!v.tailored_data.work_experience?.length && (
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">
                            Experience
                          </p>
                          <div className="space-y-2">
                            {v.tailored_data.work_experience.map((exp, i) => (
                              <div key={i}>
                                <p className="text-xs font-bold text-slate-700">
                                  {exp.role} — {exp.company}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {exp.summary}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {!!v.tailored_data.projects?.length && (
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">
                            Projects
                          </p>
                          <div className="space-y-2">
                            {v.tailored_data.projects.map((p, i) => (
                              <div key={i}>
                                <p className="text-xs font-bold text-slate-700">
                                  {p.title}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {p.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
