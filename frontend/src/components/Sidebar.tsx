import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  UserCircle2,
  Wand2,
  ShieldAlert,
  Target,
  FileEdit,
  Sparkles,
  Search,
  Bookmark,
  MessageSquare,
  LogOut,
  Menu,
  X,
  Mic2,
} from "lucide-react";
import type { AppUser } from "../App";
const NAV_GROUPS: {
  label: string;
  links: {
    to: string;
    label: string;
    icon: React.ReactNode;
  }[];
}[] = [
  {
    label: "Overview",
    links: [
      {
        to: "/dashboard",
        label: "Dashboard",
        icon: <LayoutDashboard size={18} />,
      },
    ],
  },
  {
    label: "Resume tools",
    links: [
      { to: "/resumes", label: "My Resumes", icon: <FileText size={18} /> },
      {
        to: "/profile",
        label: "Career Profile",
        icon: <UserCircle2 size={18} />,
      },
      { to: "/tailor", label: "Resume Tailoring", icon: <Wand2 size={18} /> },
      { to: "/ats", label: "ATS Auditor", icon: <ShieldAlert size={18} /> },
      {
        to: "/skill-gap",
        label: "Skill Gap Analysis",
        icon: <Target size={18} />,
      },
      {
        to: "/cover-letter",
        label: "Cover Letter",
        icon: <FileEdit size={18} />,
      },
    ],
  },
  {
    label: "Jobs",
    links: [
      {
        to: "/recommendations",
        label: "Recommended for You",
        icon: <Sparkles size={18} />,
      },
      { to: "/jobs", label: "Job Search", icon: <Search size={18} /> },
      {
        to: "/saved-jobs",
        label: "Saved & Viewed",
        icon: <Bookmark size={18} />,
      },
    ],
  },
  {
    label: "Interview prep",
    links: [
      {
        to: "/interview",
        label: "AI Interview Center",
        icon: <Mic2 size={18} />,
      },
    ],
  },
  {
    label: "Coach",
    links: [
      {
        to: "/coach",
        label: "AI Career Coach",
        icon: <MessageSquare size={18} />,
      },
    ],
  },
];
export default function Sidebar({
  user,
  onSignOut,
}: {
  user: AppUser;
  onSignOut: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const content = (
    <>
      <div className="flex items-center gap-3 mb-6 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-black shadow-lg shadow-blue-500/30 shrink-0">
          SRM
        </div>
        <h2 className="text-lg font-extrabold tracking-tight leading-tight">
          Smart Resume
          <span className="block text-blue-500 text-xs font-semibold">
            Matching Portal
          </span>
        </h2>
      </div>
      <div className="mb-6 p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 shrink-0">
        <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
          Signed in as
        </p>
        <p className="text-sm font-bold text-slate-200 mt-1 truncate">
          {user?.name}
        </p>
        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
      </div>

      <nav className="flex-1 overflow-y-auto -mr-2 pr-2 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-4 mb-1.5">
              {group.label}
            </p>
            <div className="flex flex-col gap-0.5">
              {group.links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${isActive ? "bg-blue-600 text-white shadow-md shadow-blue-600/10" : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"}`
                  }
                >
                  {link.icon}
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <button
        onClick={onSignOut}
        className="mt-4 shrink-0 flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-rose-400 hover:bg-rose-500/10 transition-colors w-full text-left"
      >
        <LogOut size={20} />
        <span>Sign out</span>
      </button>
    </>
  );
  return (
    <>
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-slate-900 text-white flex items-center justify-between px-4 py-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-black text-xs">
            SRM
          </div>
          <span className="font-bold text-sm">Smart Resume Matching</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 hover:bg-slate-800 rounded-lg"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
      </div>
      <div className="lg:hidden h-14" />

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-80 bg-slate-900 text-white flex flex-col p-6 h-full">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-5 right-5 p-1.5 hover:bg-slate-800 rounded-lg"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
            {content}
          </div>
        </div>
      )}

      <div className="hidden lg:flex w-72 bg-slate-900 text-white flex-col p-6 border-r border-slate-800 shrink-0 h-screen sticky top-0">
        {content}
      </div>
    </>
  );
}
