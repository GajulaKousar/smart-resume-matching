import React, { useEffect, useState } from "react";
import {
  FileEdit,
  Sparkles,
  Copy,
  Check,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { api } from "../services/api";
import SourceSelector from "../components/SourceSelector";
import type { CoverLetter, SourceType } from "../types";
export default function CoverLetterGenerator() {
  const [source, setSource] = useState<{
    sourceType: SourceType;
    sourceId: string;
  } | null>(null);
  const [company, setCompany] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [letter, setLetter] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<CoverLetter[]>([]);
  useEffect(() => {
    api
      .get("/api/cover-letter/history")
      .then((res) => setHistory(res.data.cover_letters || []))
      .catch(() => {});
  }, []);
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!source) return setError("Choose a resume or your profile first.");
    if (!company || !jobDesc)
      return setError("Fill in the company and job description.");
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/api/cover-letter", {
        sourceType: source.sourceType,
        sourceId: source.sourceId,
        jobDescription: jobDesc,
        companyName: company,
      });
      if (res.data.status === "success") {
        setLetter(res.data.cover_letter.content);
        setHistory((prev) => [res.data.cover_letter, ...prev]);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Could not generate the cover letter. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  const handleCopy = () => {
    navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Cover letter generator
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Generate a personalized cover letter matched to your resume or profile
          and a specific job.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 md:gap-8">
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5 h-fit"
        >
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-start gap-2 font-medium text-xs">
              <AlertTriangle size={15} className="mt-0.5 shrink-0" /> {error}
            </div>
          )}
          <SourceSelector value={source} onChange={setSource} />
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
              Company name
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
              placeholder="e.g. Microsoft"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
              Target job description
            </label>
            <textarea
              rows={6}
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors resize-none"
              placeholder="Paste the job description here..."
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-xs font-bold shadow-sm hover:bg-blue-500 disabled:bg-slate-300 transition-colors flex items-center justify-center gap-2"
          >
            <Sparkles size={14} /> {loading ? "Writing…" : "Generate letter"}
          </button>

          {history.length > 0 && (
            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-1.5">
                <Clock size={12} /> Recent letters
              </p>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {history.slice(0, 5).map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setLetter(h.content)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 text-xs text-slate-600 font-medium truncate"
                  >
                    {h.companyName} —{" "}
                    {new Date(h.createdAt).toLocaleDateString()}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>

        <div className="lg:col-span-3">
          {letter ? (
            <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm relative">
              <button
                onClick={handleCopy}
                className="absolute top-5 right-5 flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-colors"
              >
                {copied ? (
                  <Check size={13} className="text-emerald-600" />
                ) : (
                  <Copy size={13} />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 leading-relaxed pr-16">
                {letter}
              </pre>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[350px]">
              <FileEdit size={38} className="text-slate-300 mb-2" />
              <p className="text-sm font-medium">
                Fill in the form to generate a tailored cover letter.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
