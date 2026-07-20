import { api } from "./api";
import type {
  Difficulty,
  InterviewDataSource,
  InterviewType,
  QuestionCategory,
} from "../types";
export const generateQuestionSet = async (p: {
  dataSource: InterviewDataSource;
  categories: QuestionCategory[];
  difficulty?: Difficulty | null;
  questionCount?: number;
}) =>
  (
    await api.post("/api/interview/learn/generate", {
      dataSource: p.dataSource,
      categories: p.categories,
      difficulty: p.difficulty || null,
      questionCount: p.questionCount || 12,
    })
  ).data;
export const getQuestionSetHistory = async () =>
  (await api.get("/api/interview/learn/history")).data;
export const getQuestionSet = async (id: string) =>
  (await api.get(`/api/interview/learn/${id}`)).data;
export const deleteQuestionSet = async (id: string) =>
  (await api.delete(`/api/interview/learn/${id}`)).data;
export const transcribeAudio = async (blob: Blob) => {
  const fd = new FormData();
  fd.append("audio", blob, "answer.webm");
  return (
    await api.post("/api/interview/transcribe", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    })
  ).data;
};
export const startMockInterview = async (p: {
  interviewType: InterviewType;
  targetRole: string;
  dataSource: InterviewDataSource;
  questionCount?: number;
}) =>
  (
    await api.post("/api/interview/mock/start", {
      interviewType: p.interviewType,
      targetRole: p.targetRole,
      dataSource: p.dataSource,
      questionCount: p.questionCount || 8,
    })
  ).data;
export const submitMockAnswer = async (p: {
  sessionId: string;
  answerText: string;
  inputMethod: "typed" | "voice";
}) => (await api.post("/api/interview/mock/answer", p)).data;
export const endMockInterview = async (sessionId: string) =>
  (await api.post("/api/interview/mock/end", { sessionId })).data;
export const getMockSession = async (id: string) =>
  (await api.get(`/api/interview/mock/session/${id}`)).data;
export const getMockHistory = async () =>
  (await api.get("/api/interview/mock/history")).data;
export const getMockReport = async (id: string) =>
  (await api.get(`/api/interview/mock/report/${id}`)).data;
export const deleteMockReport = async (id: string) =>
  (await api.delete(`/api/interview/mock/report/${id}`)).data;
