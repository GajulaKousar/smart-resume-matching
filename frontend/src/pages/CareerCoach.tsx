import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User } from "lucide-react";
import { askCareerCoach, api } from "../services/api";
import type { FullResumeData } from "../types";
export default function CareerCoach() {
  const [resumeId, setResumeId] = useState("");
  const [resumes, setResumes] = useState<FullResumeData[]>([]);
  const [input, setInput] = useState("");
  const [chat, setChat] = useState<
    {
      role: "user" | "coach";
      text: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    api
      .get("/api/resumes")
      .then((res) => {
        const completed = (res.data.resumes || []).filter(
          (r: FullResumeData) => r.status === "completed",
        );
        setResumes(completed);
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [chat, loading]);
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input;
    setChat((prev) => [...prev, { role: "user", text: userMsg }]);
    setInput("");
    setLoading(true);
    try {
      const data = await askCareerCoach(userMsg, resumeId || undefined);
      if (data.status === "success") {
        setChat((prev) => [
          ...prev,
          { role: "coach", text: data.coach_response },
        ]);
      }
    } catch (error) {
      console.error("Failed to fetch response:", error);
      setChat((prev) => [
        ...prev,
        {
          role: "coach",
          text: "Sorry, I couldn't connect just now. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto h-screen flex flex-col">
      <div className="mb-6 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            AI career coach
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Get interview prep, resume tips, and portfolio guidance.
          </p>
        </div>
        <select
          value={resumeId}
          onChange={(e) => setResumeId(e.target.value)}
          className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 w-full sm:w-56 transition-colors"
        >
          <option value="">No resume context</option>
          {resumes.map((r) => (
            <option key={r.id} value={r.id}>
              {r.candidate_name || r.fileName}
            </option>
          ))}
        </select>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm mb-4 p-6 overflow-y-auto space-y-4 flex flex-col"
      >
        {chat.length === 0 && (
          <div className="text-slate-400 text-sm text-center my-auto flex flex-col items-center gap-2">
            <Bot size={40} className="text-slate-300" />
            <span>
              Ask about interview prep, resume wording, or career strategy.
            </span>
          </div>
        )}
        {chat.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 max-w-xl p-4 rounded-2xl text-sm leading-relaxed ${msg.role === "user" ? "bg-blue-600 text-white ml-auto" : "bg-slate-50 text-slate-700 border border-slate-100 mr-auto"}`}
          >
            <div className="mt-0.5 shrink-0">
              {msg.role === "user" ? <User size={14} /> : <Bot size={14} />}
            </div>
            <p className="whitespace-pre-wrap">{msg.text}</p>
          </div>
        ))}
        {loading && (
          <div className="text-xs font-bold text-slate-400 animate-pulse flex items-center gap-1.5">
            <Bot size={14} /> Thinking…
          </div>
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="flex gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a career question…"
          className="flex-1 px-4 py-2.5 bg-slate-50 rounded-xl text-sm font-medium focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="p-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white rounded-xl transition-colors shadow-sm shrink-0"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
