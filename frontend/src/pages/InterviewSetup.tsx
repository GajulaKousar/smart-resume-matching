import React, { useState } from "react";
import { ArrowLeft, AlertTriangle, Play } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import InterviewSourceSelector from "../components/InterviewSourceSelector";
import { startMockInterview } from "../services/interviewApi";
import type { InterviewDataSource, InterviewType } from "../types";
const TYPES: {
  value: InterviewType;
  label: string;
  description: string;
}[] = [
  {
    value: "Mixed",
    label: "Mixed",
    description: "Balanced mix of all categories",
  },
  {
    value: "Technical",
    label: "Technical",
    description: "Coding, concepts, problem solving",
  },
  {
    value: "HR",
    label: "HR",
    description: "Culture fit, expectations, logistics",
  },
  {
    value: "Behavioral",
    label: "Behavioral",
    description: "Past experiences, soft skills",
  },
  {
    value: "Resume-Based",
    label: "Resume-Based",
    description: "Deep dive on your background",
  },
];
export default function InterviewSetup() {
  const navigate = useNavigate();
  const [interviewType, setInterviewType] = useState<InterviewType>("Mixed");
  const [targetRole, setTargetRole] = useState("");
  const [questionCount, setQuestionCount] = useState(8);
  const [dataSource, setDataSource] = useState<InterviewDataSource>({
    sourceType: "none",
    sourceId: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const handleStart = async () => {
    if (!targetRole.trim())
      return setError("Enter the role you want to be interviewed for.");
    setError("");
    setLoading(true);
    try {
      const res = await startMockInterview({
        interviewType,
        targetRole: targetRole.trim(),
        dataSource: { ...dataSource, targetRole: targetRole.trim() },
        questionCount,
      });
      if (res.status === "success")
        navigate(`/interview/session/${res.sessionId}`, {
          state: { firstQuestion: res.question, progress: res.progress },
        });
    } catch (e: any) {
      setError(
        e.response?.data?.detail ||
          "Could not start the interview. Please try again.",
      );
      setLoading(false);
    }
  };
  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto">
      <Link
        to="/interview"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 mb-4"
      >
        <ArrowLeft size={14} /> AI Interview Center
      </Link>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Set up your mock interview
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Choose format, target role, and what context the AI should know about
          you.
        </p>
      </div>
      <div className="bg-white p-5 sm:p-7 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
            Target role
          </label>
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Software Engineer, Data Scientist"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
            Interview type
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setInterviewType(t.value)}
                className={`text-left p-3 rounded-xl border transition-colors ${interviewType === t.value ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}
              >
                <p className="text-xs font-bold text-slate-800">{t.label}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {t.description}
                </p>
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
            Number of questions
          </label>
          <div className="flex gap-2">
            {[5, 8, 10, 12].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setQuestionCount(n)}
                className={`px-4 py-2 rounded-lg text-xs font-bold border transition-colors ${questionCount === n ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
            Data source
          </label>
          <InterviewSourceSelector
            value={dataSource}
            onChange={setDataSource}
            showTargetRoleField={false}
          />
        </div>
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 font-medium text-sm">
            <AlertTriangle size={18} className="shrink-0" /> {error}
          </div>
        )}
        <button
          type="button"
          onClick={handleStart}
          disabled={loading}
          className="w-full bg-emerald-600 text-white font-bold px-6 py-3 rounded-lg text-sm hover:bg-emerald-700 disabled:bg-slate-300 transition-colors flex items-center justify-center gap-2"
        >
          <Play size={16} /> {loading ? "Starting…" : "Start mock interview"}
        </button>
      </div>
    </div>
  );
}
