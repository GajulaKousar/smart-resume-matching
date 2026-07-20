import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Lock,
  User,
  ShieldAlert,
  Sparkles,
  ArrowLeft,
  BarChart3,
  FileCheck2,
} from "lucide-react";
import { api } from "../services/api";
import type { AppUser } from "../App";
export default function Auth({
  onLoginSuccess,
}: {
  onLoginSuccess: (user: AppUser, token: string) => void;
}) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const endpoint = isLogin ? "login" : "signup";
    const payload = isLogin ? { email, password } : { email, password, name };
    try {
      const res = await api.post(`/api/auth/${endpoint}`, payload);
      if (res.data.status === "success") {
        if (isLogin) {
          onLoginSuccess(res.data.user, res.data.token);
        } else {
          setIsLogin(true);
          setPassword("");
          setError("");
        }
      }
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-slate-950 relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />

        <Link
          to="/"
          className="relative z-10 flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-semibold w-fit"
        >
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="relative z-10">
          <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center font-black text-white mb-8 shadow-lg shadow-blue-500/30">
            SRM
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight leading-tight mb-4">
            Land your next role with a resume that actually gets read.
          </h1>
          <p className="text-slate-400 text-base leading-relaxed max-w-md">
            Upload once. We parse it, score it against real job descriptions,
            and tell you exactly what to fix.
          </p>

          <div className="mt-10 space-y-4">
            <div className="flex items-center gap-3 text-slate-300 text-sm font-medium">
              <span className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                <FileCheck2 size={16} className="text-blue-400" />
              </span>
              Automatic resume parsing &amp; structuring
            </div>
            <div className="flex items-center gap-3 text-slate-300 text-sm font-medium">
              <span className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                <BarChart3 size={16} className="text-blue-400" />
              </span>
              Weighted ATS match scoring against open roles
            </div>
            <div className="flex items-center gap-3 text-slate-300 text-sm font-medium">
              <span className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                <Sparkles size={16} className="text-blue-400" />
              </span>
              AI cover letters &amp; career coaching, on demand
            </div>
          </div>
        </div>

        <p className="relative z-10 text-slate-600 text-xs font-medium">
          © {new Date().getFullYear()} Smart Resume Matching
        </p>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center font-black text-white mb-4">
              SRM
            </div>
          </div>

          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {isLogin ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-slate-500 text-sm mt-1.5 mb-8">
            {isLogin
              ? "Sign in to continue to your workspace."
              : "Start matching your resume to real jobs in minutes."}
          </p>

          {error && (
            <div className="p-3.5 mb-5 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-start gap-2.5 font-medium text-sm">
              <ShieldAlert size={16} className="mt-0.5 shrink-0" />{" "}
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {!isLogin && (
              <div>
                <label
                  htmlFor="name"
                  className="block text-xs font-semibold text-slate-600 mb-1.5"
                >
                  Full name
                </label>
                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="name"
                    type="text"
                    placeholder="Jordan Lee"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  required
                  minLength={isLogin ? undefined : 8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-semibold rounded-lg text-sm transition-colors shadow-sm mt-2 flex items-center justify-center gap-2"
            >
              {loading
                ? isLogin
                  ? "Signing in…"
                  : "Creating account…"
                : isLogin
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>

          <p className="text-center text-slate-500 text-sm mt-6">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
              }}
              className="text-blue-600 font-semibold hover:text-blue-700 hover:underline transition-colors"
            >
              {isLogin ? "Create one" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
