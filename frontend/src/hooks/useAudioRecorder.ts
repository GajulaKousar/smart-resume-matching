import { useCallback, useRef, useState } from "react";
import { transcribeAudio } from "../services/interviewApi";
export type RecordingStatus = "idle" | "recording" | "transcribing" | "error";
interface UseAudioRecorderResult {
  status: RecordingStatus;
  transcript: string;
  errorMessage: string;
  recognized: boolean;
  start: () => Promise<void>;
  stop: () => void;
  reset: () => void;
  setTranscript: (t: string) => void;
}
export function useAudioRecorder(): UseAudioRecorderResult {
  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [transcript, setTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [recognized, setRecognized] = useState(true);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const stop = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive")
      recorderRef.current.stop();
  }, []);
  const start = useCallback(async () => {
    setErrorMessage("");
    setTranscript("");
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setErrorMessage("Voice recording not supported in this browser.");
      setStatus("error");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (!blob.size) {
          setErrorMessage("No audio captured. Please try again.");
          setStatus("error");
          return;
        }
        setStatus("transcribing");
        try {
          const res = await transcribeAudio(blob);
          setRecognized(res.recognized);
          if (!res.recognized)
            setErrorMessage(
              "Didn't catch that — try speaking louder or type your answer.",
            );
          setTranscript(res.transcript || "");
          setStatus("idle");
        } catch (e: any) {
          setErrorMessage(
            e.response?.data?.detail ||
              "Transcription failed. Please type your answer.",
          );
          setStatus("error");
        }
      };
      recorderRef.current = recorder;
      recorder.start();
      setStatus("recording");
    } catch (e: any) {
      setErrorMessage(
        e?.name === "NotAllowedError"
          ? "Microphone access blocked. Please allow and try again."
          : "Could not access microphone.",
      );
      setStatus("error");
    }
  }, []);
  const reset = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    recorderRef.current = null;
    chunksRef.current = [];
    setTranscript("");
    setErrorMessage("");
    setRecognized(true);
    setStatus("idle");
  }, []);
  return {
    status,
    transcript,
    errorMessage,
    recognized,
    start,
    stop,
    reset,
    setTranscript,
  };
}
