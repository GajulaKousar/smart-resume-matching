import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Mic,
  Square,
  Send,
  Keyboard,
  AlertTriangle,
  Loader2,
  Bot,
  User as UserIcon,
  Clock,
  Pencil,
} from "lucide-react";
import {
  endMockInterview,
  getMockSession,
  submitMockAnswer,
} from "../services/interviewApi";
import { useAudioRecorder } from "../hooks/useAudioRecorder";
import type { InterviewProgress, InterviewTranscriptTurn } from "../types";
const CAT_COLORS: Record<string, string> = {
  Technical: "bg-blue-50 text-blue-600",
  HR: "bg-violet-50 text-violet-600",
  Behavioral: "bg-amber-50 text-amber-600",
  "Resume-Based": "bg-emerald-50 text-emerald-600",
  "Project-Based": "bg-rose-50 text-rose-600",
  "System Design": "bg-cyan-50 text-cyan-600",
};
function fmt(s: number) {
  return `${Math.floor(s / 60)
    .toString()
    .padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;
}
export default function InterviewSession() {
  const { sessionId } = useParams<{
    sessionId: string;
  }>();
  const location = useLocation() as {
    state?: {
      firstQuestion?: InterviewTranscriptTurn;
      progress?: InterviewProgress;
    };
  };
  const navigate = useNavigate();
  const [transcript, setTranscript] = useState<InterviewTranscriptTurn[]>(
    location.state?.firstQuestion ? [location.state.firstQuestion] : [],
  );
  const [progress, setProgress] = useState<InterviewProgress>(
    location.state?.progress || { current: 1, total: 8 },
  );
  const [loadingSession, setLoadingSession] = useState(
    !location.state?.firstQuestion,
  );
  const [submitting, setSubmitting] = useState(false);
  const [ending, setEnding] = useState(false);
  const [error, setError] = useState("");
  const [inputMode, setInputMode] = useState<"typed" | "voice">("typed");
  const [answerText, setAnswerText] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recorder = useAudioRecorder();
  const handleEnd = async (sid: string, replace: boolean) => {
    setEnding(true);
    try {
      const res = await endMockInterview(sid);
      if (res.status === "success")
        navigate(`/interview/report/${res.report.id}`, { replace });
    } catch (e: any) {
      setError(
        e.response?.data?.detail ||
          "Could not generate report. Please try again.",
      );
      setEnding(false);
    }
  };
  useEffect(() => {
    if (!loadingSession || !sessionId) return;
    getMockSession(sessionId)
      .then((res) => {
        setTranscript(res.session.transcript);
        setProgress({
          current: res.session.planIndex + 1,
          total: res.session.plannedQuestionCount,
        });
        if (res.session.status !== "in_progress")
          handleEnd(res.session.id, true);
      })
      .catch(() => setError("Could not load this interview session."))
      .finally(() => setLoadingSession(false));
  }, [sessionId]);
  useEffect(() => {
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [transcript]);
  useEffect(() => {
    if (
      inputMode === "voice" &&
      recorder.status === "idle" &&
      recorder.transcript
    )
      setAnswerText(recorder.transcript);
  }, [recorder.transcript, recorder.status, inputMode]);
  const current = transcript[transcript.length - 1];
  const alreadyAnswered = current?.answerText != null;
  const handleSubmit = async () => {
    if (!sessionId || !answerText.trim() || alreadyAnswered) return;
    if (recorder.status === "recording") recorder.stop();
    setError("");
    setSubmitting(true);
    try {
      const res = await submitMockAnswer({
        sessionId,
        answerText: answerText.trim(),
        inputMethod: inputMode,
      });
      setTranscript((prev) => {
        const u = [...prev];
        u[u.length - 1] = {
          ...u[u.length - 1],
          answerText: answerText.trim(),
          inputMethod: inputMode,
        };
        if (res.question) u.push(res.question);
        return u;
      });
      setAnswerText("");
      recorder.reset();
      if (res.progress) setProgress(res.progress);
      if (res.interviewComplete) await handleEnd(sessionId, false);
    } catch (e: any) {
      setError(
        e.response?.data?.detail || "Could not submit. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };
  if (loadingSession)
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-slate-400">
        <Loader2 className="animate-spin mr-2" size={20} />
        Loading…
      </div>
    );
  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] lg:h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 shrink-0">
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-slate-700">
              Question {progress.current} of {progress.total}
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-slate-400">
              <Clock size={12} />
              {fmt(elapsed)}
            </span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{
                width: `${Math.min(100, (progress.current / progress.total) * 100)}%`,
              }}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => sessionId && handleEnd(sessionId, false)}
          disabled={ending}
          className="shrink-0 text-xs font-bold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
        >
          {ending ? "Ending…" : "End interview"}
        </button>
      </div>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5 max-w-3xl mx-auto w-full"
      >
        {transcript.map((turn, i) => (
          <div key={turn.questionId + i} className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
              <div className="bg-white rounded-2xl rounded-tl-sm border border-slate-200 px-4 py-3 shadow-sm max-w-[85%]">
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${CAT_COLORS[turn.category] || "bg-slate-100 text-slate-600"}`}
                  >
                    {turn.category}
                  </span>
                  {turn.isFollowUp && (
                    <span className="text-[10px] font-bold text-slate-400">
                      Follow-up
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                  {turn.question}
                </p>
              </div>
            </div>
            {turn.answerText && (
              <div className="flex items-start gap-3 justify-end">
                <div className="bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm max-w-[85%]">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {turn.answerText}
                  </p>
                  <p className="text-[10px] text-blue-200 mt-1.5 flex items-center gap-1 justify-end">
                    {turn.inputMethod === "voice" ? (
                      <Mic size={10} />
                    ) : (
                      <Keyboard size={10} />
                    )}
                    {turn.inputMethod === "voice" ? "Voice" : "Typed"}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <UserIcon size={16} />
                </div>
              </div>
            )}
          </div>
        ))}
        {ending && (
          <div className="flex items-center justify-center gap-2 text-sm text-slate-400 py-6">
            <Loader2 size={16} className="animate-spin" />
            Evaluating your interview…
          </div>
        )}
      </div>
      {!ending && !alreadyAnswered && (
        <div className="bg-white border-t border-slate-200 px-4 sm:px-6 py-4 shrink-0">
          <div className="max-w-3xl mx-auto w-full space-y-2">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-2 text-xs">
                <AlertTriangle size={14} className="shrink-0" />
                {error}
              </div>
            )}
            {recorder.errorMessage && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 flex items-center gap-2 text-xs">
                <AlertTriangle size={14} className="shrink-0" />
                {recorder.errorMessage}
              </div>
            )}
            <div className="flex items-center gap-2 mb-1">
              <button
                type="button"
                onClick={() => {
                  setInputMode("typed");
                  if (recorder.status === "recording") recorder.stop();
                }}
                className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${inputMode === "typed" ? "bg-slate-900 text-white" : "text-slate-400 hover:bg-slate-100"}`}
              >
                <Keyboard size={13} />
                Type
              </button>
              <button
                type="button"
                onClick={() => setInputMode("voice")}
                className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${inputMode === "voice" ? "bg-slate-900 text-white" : "text-slate-400 hover:bg-slate-100"}`}
              >
                <Mic size={13} />
                Voice
              </button>
            </div>
            {inputMode === "voice" && (
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                {recorder.status === "recording" ? (
                  <button
                    type="button"
                    onClick={recorder.stop}
                    className="flex items-center gap-2 text-xs font-bold bg-rose-600 text-white px-4 py-2 rounded-lg hover:bg-rose-700 transition-colors animate-pulse"
                  >
                    <Square size={12} />
                    Stop recording
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={recorder.start}
                    disabled={recorder.status === "transcribing"}
                    className="flex items-center gap-2 text-xs font-bold bg-rose-50 text-rose-600 px-4 py-2 rounded-lg hover:bg-rose-100 transition-colors disabled:opacity-50"
                  >
                    {recorder.status === "transcribing" ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Mic size={14} />
                    )}
                    {recorder.status === "transcribing"
                      ? "Transcribing…"
                      : "Start recording"}
                  </button>
                )}
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Pencil size={11} />
                  Record, then review &amp; edit before sending
                </span>
              </div>
            )}
            <div className="flex items-end gap-2">
              <textarea
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder={
                  inputMode === "voice"
                    ? "Transcribed answer appears here — edit as needed…"
                    : "Type your answer…"
                }
                rows={3}
                className="flex-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 resize-none"
              />
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || !answerText.trim()}
                className="shrink-0 bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 disabled:bg-slate-300 transition-colors"
              >
                {submitting ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {!ending && alreadyAnswered && (
        <div className="bg-white border-t border-slate-200 px-4 sm:px-6 py-4 shrink-0">
          <div className="max-w-3xl mx-auto flex items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 size={16} className="animate-spin" />
            Waiting for the next question…
          </div>
        </div>
      )}
    </div>
  );
}
