import React from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Mic,
  History,
  ArrowRight,
  Sparkles,
} from "lucide-react";
export default function InterviewCenter() {
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full mb-3">
          <Sparkles size={12} /> AI Interview Center
        </p>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Prepare. Practice. Perform.
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Generate categorized interview questions with full coaching notes, or
          jump into a live AI-driven mock interview.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/interview/learn"
          className="group bg-white p-7 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
            <GraduationCap size={24} />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 mb-1.5">
            Learn Mode
          </h2>
          <p className="text-sm text-slate-500 leading-relaxed mb-4">
            Generate categorized questions with ideal answers, explanations, key
            points, common mistakes, and tips.
          </p>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600">
            Start learning <ArrowRight size={16} />
          </span>
        </Link>
        <Link
          to="/interview/setup"
          className="group bg-white p-7 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <Mic size={24} />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 mb-1.5">
            Mock Interview
          </h2>
          <p className="text-sm text-slate-500 leading-relaxed mb-4">
            Simulate a real interview. AI asks one question at a time, follows
            up intelligently, and grades your performance.
          </p>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600">
            Set up interview <ArrowRight size={16} />
          </span>
        </Link>
      </div>
      <Link
        to="/interview/history"
        className="mt-6 flex items-center justify-between bg-slate-900 text-white p-5 rounded-2xl hover:bg-slate-800 transition-colors"
      >
        <div className="flex items-center gap-3">
          <History size={20} className="text-slate-400" />
          <div>
            <p className="text-sm font-bold">Interview history</p>
            <p className="text-xs text-slate-400">
              Review past mock interviews, feedback, and progress over time
            </p>
          </div>
        </div>
        <ArrowRight size={18} className="text-slate-400" />
      </Link>
    </div>
  );
}
