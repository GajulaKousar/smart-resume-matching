import re
from typing import Any, Dict, List, Tuple

SKILL_ALIASES: Dict[str, str] = {
    "node.js": "node",
    "nodejs": "node",
    "reactjs": "react",
    "react.js": "react",
    "vuejs": "vue",
    "vue.js": "vue",
    "angularjs": "angular",
    "nextjs": "next.js",
    "next js": "next.js",
    "nuxtjs": "nuxt",
    "nuxt.js": "nuxt",
    "expressjs": "express",
    "express.js": "express",
    "js": "javascript",
    "ts": "typescript",
    "py": "python",
    "sklearn": "scikit-learn",
    "scikit learn": "scikit-learn",
    "torch": "pytorch",
    "amazon web services": "aws",
    "google cloud platform": "gcp",
    "google cloud": "gcp",
    "microsoft azure": "azure",
    "postgres": "postgresql",
    "psql": "postgresql",
    "mongo": "mongodb",
    "mssql": "sql server",
    "ms sql": "sql server",
    "elastic": "elasticsearch",
    "dynamo": "dynamodb",
    "k8s": "kubernetes",
    "ci cd": "ci/cd",
    "cicd": "ci/cd",
    "github actions": "ci/cd",
    "gitlab ci": "ci/cd",
    "ml": "machine learning",
    "dl": "deep learning",
    "nlp": "natural language processing",
    "llm": "large language models",
    "large language model": "large language models",
    "gen ai": "generative ai",
    "genai": "generative ai",
    "cv": "computer vision",
    "rest": "rest api",
    "restful": "rest api",
    "restful api": "rest api",
    "oop": "object oriented programming",
    "dsa": "data structures",
    ".net core": ".net",
    "dotnet": ".net",
    "c sharp": "c#",
    "golang": "go",
    "shell": "bash",
    "shell scripting": "bash",
    "linux/unix": "linux",
    "unix": "linux",
    "agile/scrum": "agile",
    "agile methodology": "agile",
}
COMMON_SKILLS: List[str] = [
    "python",
    "java",
    "javascript",
    "typescript",
    "c#",
    "c++",
    "go",
    "rust",
    "ruby",
    "php",
    "swift",
    "kotlin",
    "scala",
    "r",
    "matlab",
    "bash",
    "perl",
    "dart",
    "elixir",
    "haskell",
    "lua",
    "react",
    "angular",
    "vue",
    "next.js",
    "nuxt",
    "svelte",
    "html",
    "css",
    "sass",
    "tailwind",
    "bootstrap",
    "webpack",
    "vite",
    "jquery",
    "redux",
    "graphql",
    "rest api",
    "websockets",
    "node",
    "express",
    "fastapi",
    "django",
    "flask",
    "spring",
    "spring boot",
    ".net",
    "rails",
    "laravel",
    "nestjs",
    "gin",
    "fiber",
    "postgresql",
    "mysql",
    "mongodb",
    "redis",
    "elasticsearch",
    "sql server",
    "sqlite",
    "cassandra",
    "dynamodb",
    "firebase",
    "supabase",
    "neo4j",
    "influxdb",
    "snowflake",
    "bigquery",
    "aws",
    "azure",
    "gcp",
    "cloudflare",
    "vercel",
    "netlify",
    "heroku",
    "lambda",
    "ec2",
    "s3",
    "rds",
    "ecs",
    "eks",
    "docker",
    "kubernetes",
    "terraform",
    "ansible",
    "jenkins",
    "ci/cd",
    "github",
    "gitlab",
    "git",
    "linux",
    "nginx",
    "apache",
    "prometheus",
    "grafana",
    "datadog",
    "new relic",
    "machine learning",
    "deep learning",
    "natural language processing",
    "computer vision",
    "tensorflow",
    "pytorch",
    "scikit-learn",
    "pandas",
    "numpy",
    "matplotlib",
    "seaborn",
    "scipy",
    "spark",
    "hadoop",
    "kafka",
    "airflow",
    "dbt",
    "etl",
    "data engineering",
    "data science",
    "data analysis",
    "tableau",
    "power bi",
    "looker",
    "jupyter",
    "large language models",
    "generative ai",
    "langchain",
    "openai",
    "hugging face",
    "vector database",
    "rag",
    "react native",
    "flutter",
    "android",
    "ios",
    "xcode",
    "microservices",
    "grpc",
    "event driven",
    "domain driven design",
    "object oriented programming",
    "data structures",
    "algorithms",
    "system design",
    "unit testing",
    "integration testing",
    "selenium",
    "cypress",
    "jest",
    "pytest",
    "junit",
    "postman",
    "oauth",
    "jwt",
    "ssl",
    "penetration testing",
    "cybersecurity",
    "agile",
    "scrum",
    "kanban",
    "jira",
    "confluence",
    "communication",
    "leadership",
    "problem solving",
    "teamwork",
    "project management",
    "time management",
    "analytical thinking",
    "figma",
    "adobe xd",
    "sketch",
    "ui/ux",
    "wireframing",
    "excel",
    "microsoft office",
    "salesforce",
    "sap",
    "erp",
    "blockchain",
    "smart contracts",
    "solidity",
]


def _normalize_skill(skill: str) -> str:
    s = skill.lower().strip()
    return SKILL_ALIASES.get(s, s)


def _normalize_skills(skills: List[str]) -> List[str]:
    return list({_normalize_skill(s) for s in skills if s and s.strip()})


def _extract_skills_from_text(text: str) -> List[str]:
    text_lower = (text or "").lower()
    found = []
    for skill in COMMON_SKILLS:
        pattern = "(?<![a-z0-9])" + re.escape(skill) + "(?![a-z0-9])"
        if re.search(pattern, text_lower):
            found.append(skill)
    return found


def _infer_target_role(resume: Dict[str, Any]) -> str:
    experience = resume.get("work_experience") or []
    if experience:
        latest_title = (experience[0].get("job_title") or "").strip()
        if latest_title:
            return latest_title
    skills = set(_normalize_skills(resume.get("technical_skills") or []))
    if {"machine learning", "deep learning", "tensorflow", "pytorch"} & skills:
        return "Machine Learning Engineer"
    if {"data science", "pandas", "numpy", "data analysis"} & skills:
        return "Data Scientist"
    if {"data engineering", "spark", "airflow", "etl", "kafka"} & skills:
        return "Data Engineer"
    if {"react", "angular", "vue", "next.js"} & skills:
        return "Frontend Developer"
    if {"fastapi", "django", "flask", "spring", "node"} & skills:
        return "Backend Developer"
    if {"react", "node"} & skills:
        return "Full Stack Developer"
    if {"aws", "azure", "gcp", "kubernetes", "docker", "terraform"} & skills:
        return "DevOps Engineer"
    if {"android", "ios", "react native", "flutter"} & skills:
        return "Mobile Developer"
    if {"cybersecurity", "penetration testing"} & skills:
        return "Security Engineer"
    skill_list = list(skills)
    return f"{skill_list[0].title()} Developer" if skill_list else "Software Engineer"


def _score_skills(
    resume_skills: List[str], job_skills: List[str]
) -> Tuple[float, List[str], List[str]]:
    if not job_skills:
        return (0.0, [], [])
    resume_set = set(resume_skills)
    matched = [s for s in job_skills if s in resume_set]
    missing = [s for s in job_skills if s not in resume_set]
    return (round(len(matched) / len(job_skills) * 40, 1), matched, missing)


def _score_projects(projects: List[Dict], job_skills: List[str]) -> float:
    if not projects:
        return 0.0
    if not job_skills:
        return 0.0
    job_skill_set = set(job_skills)
    project_scores = []
    for project in projects:
        techs = _normalize_skills(project.get("technologies_used") or [])
        if not techs:
            desc = (
                project.get("description") or project.get("project_description") or ""
            )
            techs = _normalize_skills(_extract_skills_from_text(desc))
        if not techs:
            project_scores.append(0.0)
            continue
        overlap = len([t for t in techs if t in job_skill_set])
        project_scores.append(min(1.0, overlap / max(len(techs), 1)))
    if not project_scores:
        return 0.0
    avg = sum(project_scores) / len(project_scores)
    breadth_bonus = min(0.2, (sum((1 for s in project_scores if s > 0)) - 1) * 0.05)
    return round(min(25.0, (avg + breadth_bonus) * 25), 1)


_GENERIC_TITLE_WORDS = {
    "senior",
    "junior",
    "lead",
    "principal",
    "staff",
    "chief",
    "head",
    "manager",
    "director",
    "officer",
    "executive",
    "associate",
    "assistant",
    "specialist",
    "coordinator",
    "analyst",
    "engineer",
    "developer",
    "consultant",
    "representative",
    "supervisor",
    "administrator",
    "intern",
}


def _score_experience(
    experience: List[Dict], job_skills: List[str], job: Dict
) -> float:
    if not experience:
        return 0.0
    job_title = (job.get("job_title") or "").lower()
    job_skill_set = set(job_skills)
    relevance_scores = []
    for exp in experience:
        exp_title = (exp.get("job_title") or exp.get("title") or "").lower()
        exp_desc = (exp.get("description") or exp.get("responsibilities") or "").lower()
        exp_skills = _normalize_skills(
            exp.get("technologies") or exp.get("skills_used") or []
        )
        exp_text = f"{exp_title} {exp_desc}"
        score = 0.0
        job_words = {
            w
            for w in re.split("\\W+", job_title)
            if len(w) > 3 and w not in _GENERIC_TITLE_WORDS
        }
        exp_words = {
            w
            for w in re.split("\\W+", exp_title)
            if len(w) > 3 and w not in _GENERIC_TITLE_WORDS
        }
        if job_words & exp_words:
            score += 0.5
        exp_text_skills = set(_normalize_skills(_extract_skills_from_text(exp_text)))
        relevant = (exp_text_skills | set(exp_skills)) & job_skill_set
        if relevant:
            score += min(0.5, len(relevant) / max(len(job_skill_set), 1))
        relevance_scores.append(min(1.0, score))
    if not relevance_scores:
        return 0.0
    best = max(relevance_scores)
    avg = sum(relevance_scores) / len(relevance_scores)
    combined = best * 0.6 + avg * 0.4
    return round(combined * 20, 1)


def calculate_weighted_match(
    resume: Dict[str, Any], job: Dict[str, Any]
) -> Dict[str, Any]:
    raw_job_skills = job.get("skills_required") or []
    if raw_job_skills:
        job_skills = _normalize_skills(raw_job_skills)
    else:
        text_for_extraction = (
            f"{job.get('job_title', '')} {job.get('job_description', '')}"
        )
        job_skills = _normalize_skills(_extract_skills_from_text(text_for_extraction))
    resume_skills = list(
        {
            *_normalize_skills(resume.get("technical_skills") or []),
            *_normalize_skills(resume.get("soft_skills") or []),
        }
    )
    skills_score, matched_skills, missing_skills = _score_skills(
        resume_skills, job_skills
    )
    projects_score = _score_projects(resume.get("projects") or [], job_skills)
    experience_score = _score_experience(
        resume.get("work_experience") or [], job_skills, job
    )
    has_content_relevance = (
        skills_score > 0 or projects_score > 0 or experience_score > 0
    )
    education_score = 10.0 if resume.get("education") and has_content_relevance else 0.0
    certifications_score = (
        5.0 if resume.get("certifications") and has_content_relevance else 0.0
    )
    total_score = min(
        100.0,
        round(
            skills_score
            + projects_score
            + experience_score
            + education_score
            + certifications_score,
            1,
        ),
    )
    parts = []
    if matched_skills:
        shown = ", ".join((s.title() for s in matched_skills[:6]))
        parts.append(f"Matched {len(matched_skills)} required skill(s): {shown}.")
    else:
        parts.append("No direct skill keyword overlap found with this listing.")
    if projects_score >= 20:
        parts.append("Your projects show strong relevance to this role's tech stack.")
    elif projects_score >= 10:
        parts.append("Some of your projects are relevant to this role.")
    if experience_score >= 16:
        parts.append("Your work experience is highly relevant to this position.")
    elif experience_score >= 8:
        parts.append("You have some relevant work experience for this role.")
    if missing_skills:
        shown = ", ".join((s.title() for s in missing_skills[:5]))
        parts.append(f"Skills to highlight or develop: {shown}.")
    return {
        "match_percentage": total_score,
        "matching_skills": matched_skills,
        "missing_skills": missing_skills,
        "score_breakdown": {
            "skills": skills_score,
            "projects": projects_score,
            "experience": experience_score,
            "education": education_score,
            "certifications": certifications_score,
        },
        "explanation": " ".join(parts),
        "inferred_role": _infer_target_role(resume),
    }
