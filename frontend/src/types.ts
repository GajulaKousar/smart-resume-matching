export type SourceType = "resume" | "profile";
export interface ContactInfo {
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  address?: string;
}
export interface EducationEntry {
  id?: string;
  degree: string;
  institution: string;
  year?: string;
}
export interface ExperienceEntry {
  id?: string;
  role: string;
  company: string;
  duration?: string;
  summary?: string;
}
export interface ProjectEntry {
  id?: string;
  title: string;
  description?: string;
  technologies_used?: string[];
  duration?: string;
  github_link?: string;
  live_demo?: string;
}
export interface FullResumeData {
  id?: string;
  userId?: string;
  status?: "pending" | "processing" | "completed" | "failed";
  errorDetails?: string;
  fileName?: string;
  fileType?: string;
  fileUrl?: string;
  uploadedAt?: string;
  candidate_name?: string;
  professional_summary?: string;
  contact?: ContactInfo;
  technical_skills?: string[];
  soft_skills?: string[];
  education?: EducationEntry[];
  work_experience?: ExperienceEntry[];
  certifications?: string[];
  languages?: string[];
  achievements?: string[];
  projects?: ProjectEntry[];
}
export interface CareerProfile extends FullResumeData {
  createdAt?: string;
  updatedAt?: string;
}
export interface Job {
  id: string;
  job_title: string;
  company: string;
  location: string;
  employment_type: string;
  salary?: string;
  job_description: string;
  apply_url: string;
  posted_date?: string;
  source?: string;
  skills_required?: string[];
}
export interface JobMatch {
  match_percentage: number;
  matching_skills: string[];
  missing_skills: string[];
  score_breakdown?: Record<string, number>;
  explanation: string;
}
export interface RecommendedJob extends Job {
  match_percentage: number;
  matching_skills: string[];
  missing_skills: string[];
  explanation: string;
}
export interface ATSReport {
  id: string;
  score: number;
  missing_keywords: string[];
  strengths: string[];
  weaknesses: string[];
  formatting_suggestions: string[];
  bullet_improvements: string[];
  keyword_optimization: string[];
  createdAt: string;
}
export interface SkillGapReport {
  id: string;
  missing_skills: string[];
  technologies_to_learn: string[];
  certification_suggestions: string[];
  learning_roadmap: {
    step: string;
    description: string;
  }[];
  priority_recommendations: string[];
  createdAt: string;
}
export interface TailoredVersion {
  id: string;
  versionLabel: string;
  companyName?: string;
  jobDescription: string;
  tailored_data: FullResumeData;
  createdAt: string;
}
export interface CoverLetter {
  id: string;
  companyName: string;
  jobDescription: string;
  content: string;
  createdAt: string;
}
export type InterviewSourceType =
  | "resume"
  | "profile"
  | "tailored_resume"
  | "job_description"
  | "role"
  | "none";
export type QuestionCategory =
  | "Technical"
  | "HR"
  | "Behavioral"
  | "Resume-Based"
  | "Project-Based"
  | "System Design";
export type Difficulty = "Easy" | "Medium" | "Hard";
export type InterviewType =
  "Technical" | "HR" | "Behavioral" | "Resume-Based" | "Mixed";
export interface InterviewDataSource {
  sourceType: InterviewSourceType;
  sourceId?: string;
  jobDescription?: string;
  targetRole?: string;
}
export interface LearnQuestion {
  id: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  question: string;
  ideal_answer: string;
  explanation: string;
  key_points: string[];
  common_mistakes: string[];
  tips: string[];
}
export interface QuestionSet {
  id: string;
  dataSource: InterviewDataSource;
  categories: QuestionCategory[];
  difficulty?: Difficulty | null;
  questions: LearnQuestion[];
  createdAt: string;
}
export interface InterviewTranscriptTurn {
  questionId: string;
  category: QuestionCategory;
  question: string;
  isFollowUp: boolean;
  answerText?: string | null;
  inputMethod?: "typed" | "voice" | null;
  answeredAt?: string | null;
}
export interface InterviewProgress {
  current: number;
  total: number;
}
export interface QuestionAnalysis {
  question: string;
  category: QuestionCategory;
  candidate_answer: string;
  rating: "Strong" | "Adequate" | "Weak";
  feedback: string;
  better_sample_answer: string;
}
export interface InterviewReport {
  id: string;
  sessionId: string;
  interviewType: InterviewType;
  targetRole: string;
  dataSource: InterviewDataSource;
  overall_score: number;
  technical_score: number;
  hr_behavioral_score: number;
  communication_feedback: string;
  confidence_assessment: string;
  strengths: string[];
  areas_for_improvement: string[];
  question_analysis: QuestionAnalysis[];
  learning_recommendations: string[];
  transcript: InterviewTranscriptTurn[];
  createdAt: string;
}
export interface InterviewReportSummary {
  id: string;
  sessionId: string;
  interviewType: InterviewType;
  targetRole: string;
  overall_score: number;
  technical_score: number;
  hr_behavioral_score: number;
  createdAt: string;
}
