# Smart Resume Matching — Frontend

React 18 + TypeScript, built with Vite.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Runs at **http://localhost:5173**.

## Scripts

| Command           | What it does                              |
|--------------------|--------------------------------------------|
| `npm run dev`      | Start the dev server with hot reload       |
| `npm run build`    | Type-check, then build a production bundle |
| `npm run preview`  | Preview the production build locally       |

## Environment variables

| Variable             | Purpose                          |
|------------------------|-----------------------------------|
| `VITE_API_BASE_URL`    | Base URL of the FastAPI backend  |

## Pages

| Route | Page |
|---|---|
| `/dashboard` | `Dashboard.tsx` |
| `/resumes` | `MyResumes.tsx` |
| `/profile` | `ProfileBuilder.tsx` |
| `/tailor` | `ResumeTailoring.tsx` |
| `/ats` | `ATSAnalysis.tsx` |
| `/skill-gap` | `SkillGapAnalysis.tsx` |
| `/cover-letter` | `CoverLetterGenerator.tsx` |
| `/recommendations` | `JobRecommendations.tsx` |
| `/jobs` | `JobSearch.tsx` |
| `/saved-jobs` | `SavedJobs.tsx` |
| `/coach` | `CareerCoach.tsx` |
| `/interview` | `InterviewCenter.tsx` |

## Styling

Tailwind CSS. Utility classes used directly in components.

## Auth

JWT stored in `localStorage`, attached to every API request via an axios
interceptor in `src/services/api.ts`.
