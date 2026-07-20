import React, { useEffect, useState } from "react";
import {
  UserCircle2,
  Plus,
  Trash2,
  Save,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { api } from "../services/api";
import type {
  CareerProfile,
  EducationEntry,
  ExperienceEntry,
  ProjectEntry,
} from "../types";
const EMPTY: CareerProfile = {
  candidate_name: "",
  professional_summary: "",
  contact: {
    email: "",
    phone: "",
    linkedin: "",
    github: "",
    portfolio: "",
    address: "",
  },
  technical_skills: [],
  soft_skills: [],
  education: [],
  work_experience: [],
  certifications: [],
  languages: [],
  achievements: [],
  projects: [],
};
function Chip({ text, onRemove }: { text: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-semibold">
      {text}
      <button
        type="button"
        onClick={onRemove}
        className="text-slate-400 hover:text-rose-600"
      >
        ×
      </button>
    </span>
  );
}
function ChipListEditor({
  label,
  items,
  onAdd,
  onRemove,
}: {
  label: string;
  items: string[];
  onAdd: (v: string) => void;
  onRemove: (v: string) => void;
}) {
  const [input, setInput] = useState("");
  const submit = () => {
    if (input.trim()) {
      onAdd(input.trim());
      setInput("");
    }
  };
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
        {label}
      </label>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {items.map((item, i) => (
          <Chip key={i} text={item} onRemove={() => onRemove(item)} />
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), submit())}
          placeholder={`Add ${label.toLowerCase()}…`}
          className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
        />
        <button
          type="button"
          onClick={submit}
          className="px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
export default function ProfileBuilder() {
  const [profile, setProfile] = useState<CareerProfile>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    api
      .get("/api/profile")
      .then((res) => {
        if (res.data.exists) setProfile({ ...EMPTY, ...res.data.profile });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);
  const flashSaved = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };
  const persist = async (patch: Partial<CareerProfile>) => {
    setSaving(true);
    setError("");
    try {
      const res = await api.put("/api/profile", patch);
      setProfile((prev) => ({ ...prev, ...res.data.profile }));
      flashSaved();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };
  const updateChipList = (
    field:
      | "technical_skills"
      | "soft_skills"
      | "certifications"
      | "languages"
      | "achievements",
    items: string[],
  ) => {
    setProfile((prev) => ({ ...prev, [field]: items }));
    persist({ [field]: items } as Partial<CareerProfile>);
  };
  const updateStructuredList = <
    T extends {
      id?: string;
    },
  >(
    field: "education" | "work_experience" | "projects",
    items: T[],
  ) => {
    setProfile((prev) => ({ ...prev, [field]: items }));
    persist({ [field]: items } as Partial<CareerProfile>);
  };
  if (loading) {
    return (
      <div className="p-10 flex items-center justify-center text-slate-400 text-sm font-medium gap-2">
        <Loader2 size={20} className="animate-spin" /> Loading your profile…
      </div>
    );
  }
  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <UserCircle2 className="text-emerald-600" size={28} /> Career
            Profile Builder
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Build a structured profile by hand — no resume upload needed. Used
            anywhere you can choose "My Career Profile" as a data source.
          </p>
        </div>
        {saving ? (
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 shrink-0">
            <Loader2 size={13} className="animate-spin" /> Saving…
          </span>
        ) : saved ? (
          <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 shrink-0">
            <CheckCircle2 size={13} /> Saved
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-300 shrink-0">
            <Save size={13} /> Autosaves
          </span>
        )}
      </div>

      {error && (
        <div className="p-4 mb-6 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 font-medium text-sm">
          <AlertTriangle size={18} className="shrink-0" /> {error}
        </div>
      )}

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Basic information
          </h3>
          <input
            value={profile.candidate_name}
            onChange={(e) =>
              setProfile((p) => ({ ...p, candidate_name: e.target.value }))
            }
            onBlur={() => persist({ candidate_name: profile.candidate_name })}
            placeholder="Full name"
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
          <textarea
            value={profile.professional_summary}
            onChange={(e) =>
              setProfile((p) => ({
                ...p,
                professional_summary: e.target.value,
              }))
            }
            onBlur={() =>
              persist({ professional_summary: profile.professional_summary })
            }
            rows={3}
            placeholder="Professional summary"
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 resize-none"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                "email",
                "phone",
                "linkedin",
                "github",
                "portfolio",
                "address",
              ] as const
            ).map((field) => (
              <input
                key={field}
                value={profile.contact?.[field] || ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    contact: { ...p.contact, [field]: e.target.value },
                  }))
                }
                onBlur={() => persist({ contact: profile.contact })}
                placeholder={field[0].toUpperCase() + field.slice(1)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <h3 className="text-sm font-bold text-slate-900">Skills</h3>
          <ChipListEditor
            label="Technical skills"
            items={profile.technical_skills || []}
            onAdd={(v) =>
              updateChipList("technical_skills", [
                ...(profile.technical_skills || []),
                v,
              ])
            }
            onRemove={(v) =>
              updateChipList(
                "technical_skills",
                (profile.technical_skills || []).filter((s) => s !== v),
              )
            }
          />
          <ChipListEditor
            label="Soft skills"
            items={profile.soft_skills || []}
            onAdd={(v) =>
              updateChipList("soft_skills", [...(profile.soft_skills || []), v])
            }
            onRemove={(v) =>
              updateChipList(
                "soft_skills",
                (profile.soft_skills || []).filter((s) => s !== v),
              )
            }
          />
        </div>

        <ListSection<ExperienceEntry>
          title="Work experience"
          items={profile.work_experience || []}
          onChange={(items) => updateStructuredList("work_experience", items)}
          emptyItem={{ role: "", company: "", duration: "", summary: "" }}
          renderForm={(item, update) => (
            <>
              <input
                value={item.role}
                onChange={(e) => update({ ...item, role: e.target.value })}
                placeholder="Role"
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
              />
              <input
                value={item.company}
                onChange={(e) => update({ ...item, company: e.target.value })}
                placeholder="Company"
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
              />
              <input
                value={item.duration}
                onChange={(e) => update({ ...item, duration: e.target.value })}
                placeholder="Duration (e.g. 2021–2023)"
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold sm:col-span-2"
              />
              <textarea
                value={item.summary}
                onChange={(e) => update({ ...item, summary: e.target.value })}
                placeholder="What did you do?"
                rows={2}
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:col-span-2 resize-none"
              />
            </>
          )}
          renderSummary={(item) => (
            <>
              <p className="text-sm font-bold text-slate-800">
                {item.role || "Untitled role"}{" "}
                {item.company && `— ${item.company}`}
              </p>
              <p className="text-xs text-slate-400">{item.duration}</p>
            </>
          )}
        />

        <ListSection<ProjectEntry>
          title="Projects"
          items={profile.projects || []}
          onChange={(items) => updateStructuredList("projects", items)}
          emptyItem={{
            title: "",
            description: "",
            technologies_used: [],
            github_link: "",
          }}
          renderForm={(item, update) => (
            <>
              <input
                value={item.title}
                onChange={(e) => update({ ...item, title: e.target.value })}
                placeholder="Project title"
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold sm:col-span-2"
              />
              <textarea
                value={item.description}
                onChange={(e) =>
                  update({ ...item, description: e.target.value })
                }
                placeholder="Description"
                rows={2}
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:col-span-2 resize-none"
              />
              <input
                value={(item.technologies_used || []).join(", ")}
                onChange={(e) =>
                  update({
                    ...item,
                    technologies_used: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="Technologies (comma-separated)"
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
              />
              <input
                value={item.github_link}
                onChange={(e) =>
                  update({ ...item, github_link: e.target.value })
                }
                placeholder="GitHub link (optional)"
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
              />
            </>
          )}
          renderSummary={(item) => (
            <>
              <p className="text-sm font-bold text-slate-800">
                {item.title || "Untitled project"}
              </p>
              <p className="text-xs text-slate-400">
                {(item.technologies_used || []).join(", ")}
              </p>
            </>
          )}
        />

        <ListSection<EducationEntry>
          title="Education"
          items={profile.education || []}
          onChange={(items) => updateStructuredList("education", items)}
          emptyItem={{ degree: "", institution: "", year: "" }}
          renderForm={(item, update) => (
            <>
              <input
                value={item.degree}
                onChange={(e) => update({ ...item, degree: e.target.value })}
                placeholder="Degree"
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
              />
              <input
                value={item.institution}
                onChange={(e) =>
                  update({ ...item, institution: e.target.value })
                }
                placeholder="Institution"
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
              />
              <input
                value={item.year}
                onChange={(e) => update({ ...item, year: e.target.value })}
                placeholder="Year"
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
              />
            </>
          )}
          renderSummary={(item) => (
            <>
              <p className="text-sm font-bold text-slate-800">
                {item.degree || "Untitled"}
              </p>
              <p className="text-xs text-slate-400">
                {item.institution} {item.year && `• ${item.year}`}
              </p>
            </>
          )}
        />

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <h3 className="text-sm font-bold text-slate-900">
            Certifications, languages & achievements
          </h3>
          <ChipListEditor
            label="Certifications"
            items={profile.certifications || []}
            onAdd={(v) =>
              updateChipList("certifications", [
                ...(profile.certifications || []),
                v,
              ])
            }
            onRemove={(v) =>
              updateChipList(
                "certifications",
                (profile.certifications || []).filter((s) => s !== v),
              )
            }
          />
          <ChipListEditor
            label="Languages"
            items={profile.languages || []}
            onAdd={(v) =>
              updateChipList("languages", [...(profile.languages || []), v])
            }
            onRemove={(v) =>
              updateChipList(
                "languages",
                (profile.languages || []).filter((s) => s !== v),
              )
            }
          />
          <ChipListEditor
            label="Achievements"
            items={profile.achievements || []}
            onAdd={(v) =>
              updateChipList("achievements", [
                ...(profile.achievements || []),
                v,
              ])
            }
            onRemove={(v) =>
              updateChipList(
                "achievements",
                (profile.achievements || []).filter((s) => s !== v),
              )
            }
          />
        </div>
      </div>
    </div>
  );
}
function ListSection<
  T extends {
    id?: string;
  },
>({
  title,
  items,
  onChange,
  emptyItem,
  renderForm,
  renderSummary,
}: {
  title: string;
  items: T[];
  onChange: (items: T[]) => void;
  emptyItem: T;
  renderForm: (item: T, update: (next: T) => void) => React.ReactNode;
  renderSummary: (item: T) => React.ReactNode;
}) {
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [draft, setDraft] = useState<T | null>(null);
  const startAdd = () => {
    setDraft({ ...emptyItem });
    setEditingIdx(items.length);
  };
  const startEdit = (idx: number) => {
    setDraft({ ...items[idx] });
    setEditingIdx(idx);
  };
  const cancel = () => {
    setDraft(null);
    setEditingIdx(null);
  };
  const save = () => {
    if (!draft) return;
    const next = [...items];
    if (editingIdx !== null && editingIdx < items.length)
      next[editingIdx] = draft;
    else next.push(draft);
    onChange(next);
    cancel();
  };
  const remove = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <button
          type="button"
          onClick={startAdd}
          className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={item.id || idx}>
            {editingIdx === idx && draft ? (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {renderForm(draft, setDraft)}
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={save}
                    className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={cancel}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <button
                  type="button"
                  onClick={() => startEdit(idx)}
                  className="text-left flex-1 min-w-0"
                >
                  {renderSummary(item)}
                </button>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg shrink-0"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>
        ))}

        {editingIdx === items.length && draft && (
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {renderForm(draft, setDraft)}
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={save}
                className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800"
              >
                Save
              </button>
              <button
                type="button"
                onClick={cancel}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-100"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {items.length === 0 && editingIdx === null && (
          <p className="text-xs text-slate-400 text-center py-4">
            Nothing added yet.
          </p>
        )}
      </div>
    </div>
  );
}
