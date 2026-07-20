import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import MyResumes from "./pages/MyResumes";
import ProfileBuilder from "./pages/ProfileBuilder";
import ResumeTailoring from "./pages/ResumeTailoring";
import ATSAnalysis from "./pages/ATSAnalysis";
import SkillGapAnalysis from "./pages/SkillGapAnalysis";
import CoverLetterGenerator from "./pages/CoverLetterGenerator";
import JobSearch from "./pages/JobSearch";
import JobRecommendations from "./pages/JobRecommendations";
import SavedJobs from "./pages/SavedJobs";
import CareerCoach from "./pages/CareerCoach";
import InterviewCenter from "./pages/InterviewCenter";
import InterviewLearnMode from "./pages/InterviewLearnMode";
import InterviewSetup from "./pages/InterviewSetup";
import InterviewSession from "./pages/InterviewSession";
import InterviewReport from "./pages/InterviewReport";
import InterviewHistory from "./pages/InterviewHistory";
import Sidebar from "./components/Sidebar";
import { tokenStorage } from "./services/api";
export interface AppUser {
  id: string;
  email: string;
  name: string;
}
export default function App() {
  const [user, setUser] = useState<AppUser | null>(() => {
    try {
      const savedUser = localStorage.getItem("user");
      const savedToken = tokenStorage.get();
      if (
        savedUser &&
        savedToken &&
        savedUser !== "undefined" &&
        savedUser !== "null"
      ) {
        return JSON.parse(savedUser);
      }
    } catch (error) {
      console.error("[App] Failed to parse user session data:", error);
    }
    return null;
  });
  const handleLogin = (userData: AppUser, token: string) => {
    try {
      localStorage.setItem("user", JSON.stringify(userData));
      tokenStorage.set(token);
      setUser(userData);
    } catch (error) {
      console.error("[App] Failed to save login session:", error);
    }
  };
  const handleSignOut = () => {
    try {
      localStorage.removeItem("user");
      tokenStorage.clear();
      setUser(null);
    } catch (error) {
      console.error("[App] Error clearing session data:", error);
    }
  };
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
        {user && <Sidebar user={user} onSignOut={handleSignOut} />}

        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route
              path="/"
              element={!user ? <LandingPage /> : <Navigate to="/dashboard" />}
            />
            <Route
              path="/auth"
              element={
                !user ? (
                  <Auth onLoginSuccess={handleLogin} />
                ) : (
                  <Navigate to="/dashboard" />
                )
              }
            />
            <Route
              path="/dashboard"
              element={
                user ? <Dashboard user={user} /> : <Navigate to="/auth" />
              }
            />

            <Route
              path="/resumes"
              element={user ? <MyResumes /> : <Navigate to="/auth" />}
            />

            <Route
              path="/profile"
              element={user ? <ProfileBuilder /> : <Navigate to="/auth" />}
            />

            <Route
              path="/tailor"
              element={user ? <ResumeTailoring /> : <Navigate to="/auth" />}
            />

            <Route
              path="/ats"
              element={user ? <ATSAnalysis /> : <Navigate to="/auth" />}
            />

            <Route
              path="/skill-gap"
              element={user ? <SkillGapAnalysis /> : <Navigate to="/auth" />}
            />

            <Route
              path="/cover-letter"
              element={
                user ? <CoverLetterGenerator /> : <Navigate to="/auth" />
              }
            />

            <Route
              path="/recommendations"
              element={user ? <JobRecommendations /> : <Navigate to="/auth" />}
            />

            <Route
              path="/jobs"
              element={user ? <JobSearch /> : <Navigate to="/auth" />}
            />
            <Route
              path="/saved-jobs"
              element={user ? <SavedJobs /> : <Navigate to="/auth" />}
            />

            <Route
              path="/coach"
              element={user ? <CareerCoach /> : <Navigate to="/auth" />}
            />
            <Route
              path="/interview"
              element={user ? <InterviewCenter /> : <Navigate to="/auth" />}
            />
            <Route
              path="/interview/learn"
              element={user ? <InterviewLearnMode /> : <Navigate to="/auth" />}
            />
            <Route
              path="/interview/setup"
              element={user ? <InterviewSetup /> : <Navigate to="/auth" />}
            />
            <Route
              path="/interview/session/:sessionId"
              element={user ? <InterviewSession /> : <Navigate to="/auth" />}
            />
            <Route
              path="/interview/report/:reportId"
              element={user ? <InterviewReport /> : <Navigate to="/auth" />}
            />
            <Route
              path="/interview/history"
              element={user ? <InterviewHistory /> : <Navigate to="/auth" />}
            />

            <Route path="/upload" element={<Navigate to="/resumes" />} />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
