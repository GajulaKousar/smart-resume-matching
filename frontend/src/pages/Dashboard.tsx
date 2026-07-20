import React from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  UserCircle2,
  Wand2,
  ShieldAlert,
  Target,
  FileEdit,
  Sparkles,
  Search,
  Bookmark,
  ArrowUpRight,
  Radio,
} from "lucide-react";
import type { AppUser } from "../App";
const FEATURE_CARDS = [
  {
    to: "/resumes",
    label: "My Resumes",
    desc: "Upload PDF or Word, manage your library",
    icon: <FileText size={20} className="text-blue-600" />,
    bg: "bg-blue-50 border-blue-100",
  },
  {
    to: "/profile",
    label: "Career Profile",
    desc: "Build your profile by hand",
    icon: <UserCircle2 size={20} className="text-emerald-600" />,
    bg: "bg-emerald-50 border-emerald-100",
  },
  {
    to: "/tailor",
    label: "Resume Tailoring",
    desc: "Paste a JD, get a tailored version",
    icon: <Wand2 size={20} className="text-violet-600" />,
    bg: "bg-violet-50 border-violet-100",
  },
  {
    to: "/ats",
    label: "ATS Auditor",
    desc: "Score and improve ATS compatibility",
    icon: <ShieldAlert size={20} className="text-rose-600" />,
    bg: "bg-rose-50 border-rose-100",
  },
  {
    to: "/skill-gap",
    label: "Skill Gap Analysis",
    desc: "See what to learn next",
    icon: <Target size={20} className="text-amber-600" />,
    bg: "bg-amber-50 border-amber-100",
  },
  {
    to: "/cover-letter",
    label: "Cover Letter",
    desc: "Generate a personalized letter",
    icon: <FileEdit size={20} className="text-indigo-600" />,
    bg: "bg-indigo-50 border-indigo-100",
  },
  {
    to: "/recommendations",
    label: "Recommended for You",
    desc: "Real jobs, ranked by match",
    icon: <Sparkles size={20} className="text-blue-600" />,
    bg: "bg-blue-50 border-blue-100",
  },
  {
    to: "/jobs",
    label: "Job Search",
    desc: "Search real listings, apply directly",
    icon: <Search size={20} className="text-teal-600" />,
    bg: "bg-teal-50 border-teal-100",
  },
  {
    to: "/saved-jobs",
    label: "Saved & Viewed",
    desc: "Jobs you bookmarked or opened",
    icon: <Bookmark size={20} className="text-orange-600" />,
    bg: "bg-orange-50 border-orange-100",
  },
];
export default function Dashboard({ user }: { user: AppUser }) {
  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Welcome back, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Everything you need to land your next role, in one place.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-full text-emerald-700 font-bold w-fit">
          <Radio size={13} className="animate-pulse" /> All systems connected
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
        {FEATURE_CARDS.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="group p-5 bg-white border border-slate-200 shadow-sm rounded-2xl flex items-start gap-4 transition-all hover:shadow-md hover:border-slate-300"
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 ${card.bg}`}
            >
              {card.icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-800">{card.label}</p>
                <ArrowUpRight
                  size={15}
                  className="text-slate-300 group-hover:text-slate-500 transition-colors shrink-0"
                />
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{card.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
