import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Cpu, Database } from "lucide-react";
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-center items-center px-6 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="max-w-4xl text-center z-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-slate-800 text-blue-400 text-xs font-semibold mb-8 shadow-inner">
          <Cpu size={14} /> Powered by Azure Frameworks & Gemini 2.5 Flash
        </div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-8 leading-[1.1] bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400">
          Smart Resume Matching <br className="hidden md:block" />
          System Optimization Portal
        </h1>
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
          Verify ATS profiles, calculate algorithmic matching metrics, and
          manage pipeline extractions across secure cloud storage arrays.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 max-w-sm mx-auto">
          <Link
            to="/auth"
            className="flex items-center justify-center gap-2 bg-blue-600 text-white font-bold px-8 py-4 rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-all group"
          >
            Access System Gateway{" "}
            <ArrowRight
              size={18}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>
      </div>
      <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 border-t border-slate-900 pt-12 z-10">
        {[
          {
            icon: <Database className="text-blue-500" size={24} />,
            title: "Azure NoSQL Architecture",
            desc: "Saves configuration records natively to scalable Cosmos DB NoSQL container layouts.",
          },
          {
            icon: <ShieldCheck className="text-emerald-500" size={24} />,
            title: "Cognitive Parsing",
            desc: "Processes document layouts via Azure AI Document Intelligence structures.",
          },
          {
            icon: <Cpu className="text-purple-500" size={24} />,
            title: "Generative Synthesis",
            desc: "Maps text across 16 core parameter classes dynamically with Gemini engines.",
          },
        ].map((feat, idx) => (
          <div
            key={idx}
            className="p-6 rounded-2xl bg-slate-900/40 border border-slate-900 backdrop-blur-sm"
          >
            <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-4 shadow-inner">
              {feat.icon}
            </div>
            <h3 className="text-lg font-bold text-slate-200 mb-2">
              {feat.title}
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              {feat.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
