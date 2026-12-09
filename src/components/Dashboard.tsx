import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleDollarSign,
  Compass,
  Flag,
  Gem,
  Goal as GoalIcon,
  Grid2X2,
  Home as HomeIcon,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  Menu,
  Moon,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Trophy,
  WalletCards,
  X,
  Trash2,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useToastHelpers } from "./ui/Toast";
import { ConfirmDialog } from "./ui/Modal";
import { useTheme } from "../hooks/useTheme";

type CurrencyCode = "USD" | "EUR" | "KSH" | "NGN" | "ZAR" | "INR" | "JPY" | "CNY" | "AUD" | "CAD" | "CHF" | "GBP";
type GoalColor = "orange" | "blue" | "purple" | "green" | "pink";

type Milestone = {
  id: string;
  name: string;
  target: number;
  date: string;
  completed: boolean;
};

type Goal = {
  id: string;
  name: string;
  description: string;
  target: number;
  saved: number;
  currency: CurrencyCode;
  date: string;
  color: GoalColor;
  icon: string;
  milestones: Milestone[];
};

type GoalForm = Omit<Goal, "id" | "saved">;

const currencies: CurrencyCode[] = ["USD", "EUR", "KSH", "NGN", "ZAR", "INR", "JPY", "CNY", "AUD", "CAD", "CHF", "GBP"];
const colorOptions: GoalColor[] = ["orange", "blue", "purple", "green", "pink"];
const colorHex: Record<GoalColor, string> = {
  orange: "#e78345",
  blue: "#5c82d9",
  purple: "#9174d8",
  green: "#75a984",
  pink: "#d97893",
};
const iconOptions = ["home", "travel", "camera", "gem", "goal", "zap"];
const iconMap: Record<string, LucideIcon> = {
  home: HomeIcon,
  travel: Compass,
  camera: Sparkles,
  gem: Gem,
  goal: GoalIcon,
  zap: Zap,
};
const ratesToUsd: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 1.09,
  KSH: 0.0077,
  NGN: 0.00062,
  ZAR: 0.055,
  INR: 0.012,
  JPY: 0.0067,
  CNY: 0.138,
  AUD: 0.65,
  CAD: 0.72,
  CHF: 1.13,
  GBP: 1.27,
};

const defaultGoals: Goal[] = [
  {
    id: "home-deposit",
    name: "Home deposit",
    description: "Building a place that feels like ours.",
    target: 42000,
    saved: 29450,
    currency: "USD",
    date: "2027-08-20",
    color: "orange",
    icon: "home",
    milestones: [
      { id: "hd-1", name: "Emergency buffer", target: 10000, date: "2026-12-20", completed: true },
      { id: "hd-2", name: "First 50%", target: 21000, date: "2027-02-18", completed: true },
      { id: "hd-3", name: "Final deposit", target: 42000, date: "2027-08-20", completed: false },
    ],
  },
  {
    id: "creative-studio",
    name: "Creative studio",
    description: "A brighter space for better ideas.",
    target: 15000,
    saved: 8350,
    currency: "USD",
    date: "2027-04-10",
    color: "purple",
    icon: "camera",
    milestones: [
      { id: "cs-1", name: "Desk + lighting", target: 4500, date: "2026-12-30", completed: true },
      { id: "cs-2", name: "Camera upgrade", target: 10000, date: "2027-02-15", completed: false },
      { id: "cs-3", name: "Room setup", target: 15000, date: "2027-04-10", completed: false },
    ],
  },
  {
    id: "coast-trip",
    name: "Coast trip",
    description: "Seven slow days by the Indian Ocean.",
    target: 180000,
    saved: 108000,
    currency: "KSH",
    date: "2027-01-24",
    color: "blue",
    icon: "travel",
    milestones: [
      { id: "ct-1", name: "Flights", target: 65000, date: "2026-12-15", completed: true },
      { id: "ct-2", name: "Stay", target: 125000, date: "2027-01-05", completed: false },
      { id: "ct-3", name: "Slow mornings", target: 180000, date: "2027-01-24", completed: false },
    ],
  },
  {
    id: "wedding-weekend",
    name: "Wedding weekend",
    description: "Making room for the people we love.",
    target: 12000,
    saved: 9600,
    currency: "USD",
    date: "2027-06-12",
    color: "pink",
    icon: "gem",
    milestones: [
      { id: "ww-1", name: "Venue deposit", target: 4000, date: "2026-12-21", completed: true },
      { id: "ww-2", name: "Catering", target: 8000, date: "2027-02-20", completed: true },
      { id: "ww-3", name: "The details", target: 12000, date: "2027-06-12", completed: false },
    ],
  },
];

const trendData = [
  { month: "Aug", amount: 12 },
  { month: "Sep", amount: 18 },
  { month: "Oct", amount: 21 },
  { month: "Nov", amount: 29 },
  { month: "Dec", amount: 37 },
  { month: "Jan", amount: 45 },
  { month: "Feb", amount: 54 },
  { month: "Mar", amount: 63 },
  { month: "Apr", amount: 71 },
];

const blankForm = (): GoalForm => ({
  name: "",
  description: "",
  target: 5000,
  currency: "USD",
  date: "2027-06-30",
  color: "orange",
  icon: "goal",
  milestones: [
    { id: `milestone-${Date.now()}`, name: "First step", target: 1000, date: "2027-02-28", completed: false },
  ],
});

function formatCurrency(value: number, currency: CurrencyCode, compact = false) {
  if (currency === "KSH") {
    const formatted = new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 0,
      notation: compact && Math.abs(value) >= 1000 ? "compact" : "standard",
    }).format(value);
    return `KSh ${formatted}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
    notation: compact && Math.abs(value) >= 1000 ? "compact" : "standard",
  }).format(value);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${date}T12:00:00`));
}

function progressOf(goal: Goal) {
  return Math.min(100, Math.round((goal.saved / goal.target) * 100));
}

function daysUntil(date: string) {
  const now = new Date("2026-12-09T12:00:00");
  const end = new Date(`${date}T12:00:00`);
  return Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86400000));
}

function readFallbackGoals() {
  try {
    const stored = localStorage.getItem("goalflow-goals");
    if (!stored) return defaultGoals;
    const parsed = JSON.parse(stored) as Goal[];
    return parsed.map(goal => ({ ...goal, currency: (goal.currency as string) === "KES" ? "KSH" : goal.currency } as Goal));
  } catch {
    return defaultGoals;
  }
}

function saveFallbackGoals(goals: Goal[]) {
  try {
    localStorage.setItem("goalflow-goals", JSON.stringify(goals));
  } catch {
    // Local fallback storage is best-effort.
  }
}

async function saveGoalToDatabase(goal: Goal) {
  const response = await fetch(`/api/goals/${encodeURIComponent(goal.id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(goal),
  });
  if (!response.ok) throw new Error("Database unavailable");
}

function CircularProgress({ value, color, size = 104 }: { value: number; color: GoalColor; size?: number }) {
  const reduceMotion = useReducedMotion();
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg viewBox="0 0 104 104" className="ring-svg" aria-label={`${value}% complete`}>
        <circle className="ring-track" cx="52" cy="52" r={radius} />
        <motion.circle
          className="ring-value"
          cx="52"
          cy="52"
          r={radius}
          style={{ stroke: colorHex[color], strokeDasharray: circumference, transformOrigin: "52px 52px" }}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - (value / 100) * circumference }}
          transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 18, delay: 0.15 }}
        />
      </svg>
      <div className="ring-label"><strong>{value}%</strong><span>saved</span></div>
    </div>
  );
}

function GoalIconBadge({ goal, large = false }: { goal: Goal; large?: boolean }) {
  const Icon = iconMap[goal.icon] ?? Target;
  return (
    <div className={`goal-icon ${goal.color} ${large ? "large" : ""}`}>
      <Icon size={large ? 23 : 19} strokeWidth={1.8} />
    </div>
  );
}

function StatCard({ icon: Icon, eyebrow, value, detail, tone }: { icon: LucideIcon; eyebrow: string; value: string; detail: string; tone: string }) {
  return (
    <motion.div className="stat-card" whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 280, damping: 22 }}>
      <div className={`stat-icon ${tone}`}><Icon size={17} /></div>
      <div className="stat-copy"><span>{eyebrow}</span><strong>{value}</strong><small>{detail}</small></div>
      <ArrowUpRight className="stat-arrow" size={16} />
    </motion.div>
  );
}

function GoalCard({ goal, onSelect, selected, onToggleMilestone, onDelete }: { goal: Goal; onSelect: () => void; selected: boolean; onToggleMilestone: (milestoneId: string) => void; onDelete: () => void }) {
  const progress = progressOf(goal);
  const completed = goal.milestones.filter(milestone => milestone.completed).length;
  const next = goal.milestones.find(milestone => !milestone.completed);
  const reduceMotion = useReducedMotion();
  return (
    <motion.article
      layout
      className={`goal-card ${selected ? "selected" : ""}`}
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 240, damping: 24 }}
      onClick={onSelect}
    >
      <div className="goal-card-top">
        <GoalIconBadge goal={goal} />
        <div className="goal-heading"><h3>{goal.name}</h3><p>{goal.description}</p></div>
        <button className="icon-button subtle" aria-label={`Delete ${goal.name}`} onClick={event => { event.stopPropagation(); onDelete(); }}><Trash2 size={17} /></button>
      </div>
      <div className="goal-numbers"><div><span>Saved so far</span><strong>{formatCurrency(goal.saved, goal.currency)}</strong></div><div className="goal-deadline"><span>Target date</span><strong>{formatDate(goal.date)}</strong></div></div>
      <div className="progress-line"><motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 16, delay: 0.2 }} style={{ background: colorHex[goal.color] }} /></div>
      <div className="goal-footer"><span className="progress-text"><b>{progress}%</b> of {formatCurrency(goal.target, goal.currency, true)}</span><span className="milestone-count"><ListChecks size={14} /> {completed}/{goal.milestones.length} steps</span></div>
      {selected && next && (
        <div className="next-step" onClick={event => event.stopPropagation()}>
          <div className="next-step-copy"><span>Up next</span><strong>{next.name}</strong><small>Due {formatDate(next.date)}</small></div>
          <button className={`step-check ${next.completed ? "done" : ""}`} aria-label={`Mark ${next.name} complete`} onClick={() => onToggleMilestone(next.id)}>{next.completed && <Check size={14} />}</button>
        </div>
      )}
    </motion.article>
  );
}

function CreateGoalModal({ onClose, onCreate }: { onClose: () => void; onCreate: (goal: Goal) => void }) {
  const { error } = useToastHelpers();
  const [form, setForm] = useState<GoalForm>(blankForm);
  const [step, setStep] = useState<1 | 2>(1);
  const reduceMotion = useReducedMotion();
  const update = <K extends keyof GoalForm>(key: K, value: GoalForm[K]) => setForm(current => ({ ...current, [key]: value }));
  const updateMilestone = (id: string, key: keyof Milestone, value: string | number) => setForm(current => ({ ...current, milestones: current.milestones.map(item => item.id === id ? { ...item, [key]: value } : item) }));
  const addMilestone = () => setForm(current => ({ ...current, milestones: [...current.milestones, { id: `milestone-${Date.now()}`, name: "", target: 1000, date: current.date, completed: false }] }));
  const removeMilestone = (id: string) => setForm(current => ({ ...current, milestones: current.milestones.filter(item => item.id !== id) }));
  const submit = () => {
    if (!form.name.trim()) { error("Give your goal a name first"); setStep(1); return; }
    onCreate({ ...form, id: `goal-${Date.now()}`, saved: 0, name: form.name.trim(), description: form.description.trim() || "A goal worth making space for." });
  };
  return (
    <AnimatePresence>
      <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
        <motion.div className="goal-modal" role="dialog" aria-modal="true" aria-labelledby="create-goal-title" initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} transition={{ type: "spring", stiffness: 260, damping: 25 }} onMouseDown={event => event.stopPropagation()}>
          <div className="modal-header"><div><span className="overline">New intention</span><h2 id="create-goal-title">Create a goal</h2><p>Make the next meaningful thing feel tangible.</p></div><button className="icon-button" onClick={onClose} aria-label="Close modal"><X size={19} /></button></div>
          <div className="modal-steps"><span className={step === 1 ? "active" : "complete"}><b>01</b> Goal details</span><i /><span className={step === 2 ? "active" : ""}><b>02</b> Milestones</span></div>
          {step === 1 ? (
            <div className="modal-body">
              <label>Goal name<input autoFocus value={form.name} onChange={event => update("name", event.target.value)} placeholder="e.g. A home of our own" /></label>
              <label>Short description<textarea value={form.description} onChange={event => update("description", event.target.value)} placeholder="What will this make possible?" rows={2} /></label>
              <div className="form-grid two"><label>Target amount<div className="amount-input"><select value={form.currency} onChange={event => update("currency", event.target.value as CurrencyCode)}>{currencies.map(currency => <option key={currency}>{currency}</option>)}</select><input type="number" min="1" value={form.target} onChange={event => update("target", Number(event.target.value))} /></div></label><label>Target date<input type="date" value={form.date} onChange={event => update("date", event.target.value)} /></label></div>
              <div className="form-field"><span className="field-label">Choose an icon</span><div className="icon-picker">{iconOptions.map(icon => { const Icon = iconMap[icon]; return <button type="button" key={icon} className={form.icon === icon ? "selected" : ""} onClick={() => update("icon", icon)}><Icon size={18} /></button>; })}</div></div>
              <div className="form-field"><span className="field-label">Accent color</span><div className="color-picker">{colorOptions.map(color => <button type="button" key={color} aria-label={color} className={form.color === color ? "selected" : ""} style={{ background: colorHex[color] }} onClick={() => update("color", color)} />)}</div></div>
            </div>
          ) : (
            <div className="modal-body milestones-editor"><div className="milestone-intro"><div className="mini-icon"><Flag size={17} /></div><div><strong>Small steps, real momentum.</strong><p>Give your future self a few clear wins to look forward to.</p></div></div>{form.milestones.map((milestone, index) => <div className="milestone-row" key={milestone.id}><span className="milestone-index">{String(index + 1).padStart(2, "0")}</span><input aria-label={`Milestone ${index + 1} name`} value={milestone.name} onChange={event => updateMilestone(milestone.id, "name", event.target.value)} placeholder="Milestone name" /><input aria-label={`Milestone ${index + 1} target`} type="number" min="1" value={milestone.target} onChange={event => updateMilestone(milestone.id, "target", Number(event.target.value))} /><input aria-label={`Milestone ${index + 1} date`} type="date" value={milestone.date} onChange={event => updateMilestone(milestone.id, "date", event.target.value)} />{form.milestones.length > 1 && <button className="icon-button subtle" type="button" onClick={() => removeMilestone(milestone.id)} aria-label="Remove milestone"><X size={16} /></button>}</div>)}<button className="add-milestone" type="button" onClick={addMilestone}><Plus size={15} /> Add another milestone</button></div>
          )}
          <div className="modal-actions">{step === 2 && <button className="text-button" type="button" onClick={() => setStep(1)}>Back</button>}<div className="modal-actions-right"><button className="secondary-button" type="button" onClick={onClose}>Cancel</button>{step === 1 ? <button className="primary-button" type="button" onClick={() => setStep(2)}>Continue <ArrowUpRight size={16} /></button> : <button className="primary-button" type="button" onClick={submit}>Create goal <Sparkles size={16} /></button>}</div></div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function SettingsPanel({ onClose, theme, onToggleTheme, databaseReady }: { onClose: () => void; theme: "light" | "dark"; onToggleTheme: () => void; databaseReady: boolean }) {
  const [reducedMotion, setReducedMotion] = useState(() => localStorage.getItem("goalflow-reduced-motion") === "true");
  const toggleReducedMotion = () => {
    setReducedMotion(current => {
      const next = !current;
      localStorage.setItem("goalflow-reduced-motion", String(next));
      return next;
    });
  };

  return (
    <AnimatePresence>
      <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
        <motion.div className="goal-modal settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title" initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} transition={{ type: "spring", stiffness: 260, damping: 25 }} onMouseDown={event => event.stopPropagation()}>
          <div className="modal-header"><div><span className="overline">Workspace preferences</span><h2 id="settings-title">Settings</h2><p>Shape the space around the way you work.</p></div><button className="icon-button" onClick={onClose} aria-label="Close settings"><X size={19} /></button></div>
          <div className="modal-body settings-body">
            <div className="settings-section-label">Appearance</div>
            <div className="settings-row"><div className="settings-row-copy"><strong>Theme</strong><small>{theme === "dark" ? "OLED dark mode" : "Light mode"} · Manual preference</small></div><button className="settings-control" onClick={onToggleTheme} aria-label="Toggle theme">{theme === "dark" ? <Moon size={15} /> : <Sun size={15} />}<span>{theme === "dark" ? "Dark" : "Light"}</span></button></div>
            <div className="settings-row"><div className="settings-row-copy"><strong>Reduced motion</strong><small>Use calmer transitions and animations</small></div><button className={`settings-switch ${reducedMotion ? "on" : ""}`} onClick={toggleReducedMotion} aria-pressed={reducedMotion} aria-label="Toggle reduced motion"><span /></button></div>
            <div className="settings-section-label">Data</div>
            <div className="settings-row"><div className="settings-row-copy"><strong>Goal storage</strong><small>{databaseReady ? "Connected to the persistent PostgreSQL database" : "Using local fallback until the Docker API is available"}</small></div><span className={`status-pill ${databaseReady ? "ready" : "offline"}`}><i />{databaseReady ? "Connected" : "Offline"}</span></div>
            <div className="settings-note"><Sparkles size={15} /><span>Your goals are private to this workspace. Theme and reduced-motion preferences stay on this device.</span></div>
          </div>
          <div className="modal-actions"><span className="settings-saved"><Check size={14} /> Preferences save automatically</span><button className="primary-button" type="button" onClick={onClose}>Done</button></div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function Dashboard() {
  const { resolvedTheme, setTheme } = useTheme("system");
  const theme = resolvedTheme;
  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");
  const { info, success, error } = useToastHelpers();
  const toast = Object.assign(
    (message: string, options?: { description?: string }) => info(message, options?.description),
    {
      success: (message: string, options?: { description?: string }) => success(message, options?.description),
      error: (message: string, options?: { description?: string }) => error(message, options?.description),
    },
  );
  const [goals, setGoals] = useState<Goal[]>(defaultGoals);
  const [databaseReady, setDatabaseReady] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState<Goal | null>(null);
  const [selectedId, setSelectedId] = useState("home-deposit");
  const [filter, setFilter] = useState<"all" | "in-progress" | "completed">("all");
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let active = true;
    async function loadGoals() {
      try {
        const response = await fetch("/api/goals");
        if (!response.ok) throw new Error("Database unavailable");
        const payload = await response.json() as { goals: Goal[] };
        const storedGoals = readFallbackGoals();
        const initialGoals = payload.goals.length ? payload.goals : storedGoals;
        if (!payload.goals.length) await Promise.all(initialGoals.map(saveGoalToDatabase));
        if (active) {
          setGoals(initialGoals);
          setDatabaseReady(true);
        }
      } catch {
        if (active) {
          setGoals(readFallbackGoals());
          info("Database unavailable", "Showing local fallback data until the Docker services are running.");
        }
      }
    }
    void loadGoals();
    return () => { active = false; };
  }, [info]);

  const createGoal = async (goal: Goal) => {
    setGoals(current => [goal, ...current]);
    setSelectedId(goal.id);
    setShowCreate(false);
    try {
      await saveGoalToDatabase(goal);
      setDatabaseReady(true);
      toast.success("Goal created", { description: `${goal.name} is ready for its first milestone.` });
    } catch {
      toast.error("Could not save goal", { description: "Start the Docker database and try again." });
    }
  };

  const deleteGoal = async () => {
    if (!goalToDelete) return;
    const deletedGoal = goalToDelete;
    const remainingGoals = goals.filter(goal => goal.id !== deletedGoal.id);
    setGoals(remainingGoals);
    setGoalToDelete(null);
    if (selectedId === deletedGoal.id) setSelectedId(remainingGoals[0]?.id ?? "");
    try {
      if (databaseReady) {
        const response = await fetch(`/api/goals/${encodeURIComponent(deletedGoal.id)}`, { method: "DELETE" });
        if (!response.ok) throw new Error("Database unavailable");
      } else {
        saveFallbackGoals(remainingGoals);
      }
      toast.success("Goal deleted", { description: `${deletedGoal.name} has been removed.` });
    } catch {
      toast.error("Could not delete goal", { description: "The goal was removed here, but the database could not be updated." });
    }
  };

  const toggleMilestone = async (goalId: string, milestoneId: string) => {
    const currentGoal = goals.find(goal => goal.id === goalId);
    if (!currentGoal) return;
    const updatedGoal = { ...currentGoal, milestones: currentGoal.milestones.map(milestone => milestone.id === milestoneId ? { ...milestone, completed: !milestone.completed } : milestone) };
    setGoals(current => current.map(goal => goal.id === goalId ? updatedGoal : goal));
    try {
      await saveGoalToDatabase(updatedGoal);
      const milestone = updatedGoal.milestones.find(item => item.id === milestoneId);
      if (milestone?.completed) toast.success("Milestone complete", { description: "Small steps add up to a life you chose." });
    } catch {
      toast.error("Could not save milestone", { description: "Check that the Docker database is running." });
    }
  };

  const selectedGoal = goals.find(goal => goal.id === selectedId) ?? goals[0];
  const visibleGoals = useMemo(() => goals.filter(goal => {
    const matchesSearch = `${goal.name} ${goal.description}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || (filter === "completed" ? progressOf(goal) >= 100 : progressOf(goal) < 100);
    return matchesSearch && matchesFilter;
  }), [goals, filter, search]);
  const totalSavedUsd = Math.round(goals.reduce((sum, goal) => sum + goal.saved * ratesToUsd[goal.currency], 0));
  const activeCount = goals.filter(goal => progressOf(goal) < 100).length;
  const completedMilestones = goals.flatMap(goal => goal.milestones).filter(milestone => milestone.completed).length;
  const upcoming = [...goals].sort((a, b) => daysUntil(a.date) - daysUntil(b.date))[0];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="brand"><div className="brand-mark"><span /></div><span>goal<span>flow</span></span></div>
        <button className="mobile-close icon-button" onClick={() => setMobileMenu(false)} aria-label="Close navigation"><X size={19} /></button>
        <div className="workspace-switch"><div className="workspace-avatar">PI</div><div><strong>Peter's space</strong><small>{databaseReady ? "PostgreSQL workspace" : "Local fallback"}</small></div><ChevronDown size={15} /></div>
        <nav className="main-nav"><span className="nav-label">Workspace</span><button className="active"><LayoutDashboard size={18} /> Overview</button><button onClick={() => document.getElementById("goals")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" })}><Grid2X2 size={18} /> My goals <em>{goals.length}</em></button><button onClick={() => toast("Insights will grow with your goals", { description: "Charts are ready for your future progress story." })}><TrendingUp size={18} /> Insights</button><span className="nav-label second">Personal</span><button onClick={() => { setShowSettings(true); setMobileMenu(false); }}><Settings2 size={18} /> Settings</button></nav>
        <div className="sidebar-bottom"><div className="tip-card"><div className="tip-icon"><Lightbulb size={16} /></div><strong>One kind step</strong><p>You don't need a perfect plan. Just a next one.</p><button onClick={() => setShowCreate(true)}>Add a goal <ArrowUpRight size={14} /></button></div></div>
      </aside>
      {mobileMenu && <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />}
      <main className="main-content">
        <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileMenu(true)} aria-label="Open navigation"><Menu size={20} /></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>Overview</strong></div><div className="topbar-actions"><div className="search-box"><Search size={16} /><input aria-label="Search goals" placeholder="Search goals" value={search} onChange={event => setSearch(event.target.value)} /><kbd>⌘ K</kbd></div><button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button><button className="avatar-button">PI</button></div></header>
        <div className="page-inner">
          <section className="welcome-row"><div><span className="overline">Wednesday, December 9, 2026</span><h1>Good morning, Peter <span>✦</span></h1><p>Keep your eyes on what matters. Your future is taking shape.</p></div><button className="primary-button create-button" onClick={() => setShowCreate(true)}><Plus size={17} /> Create goal</button></section>
          <section className="stats-grid"><StatCard icon={WalletCards} eyebrow="Total saved" value={formatCurrency(totalSavedUsd, "USD", true)} detail="Across your goals" tone="orange" /><StatCard icon={Target} eyebrow="Active goals" value={String(activeCount).padStart(2, "0")} detail={`${goals.length - activeCount} completed so far`} tone="blue" /><StatCard icon={Flag} eyebrow="Next target" value={upcoming ? `${daysUntil(upcoming.date)} days` : "—"} detail={upcoming ? upcoming.name : "Create a goal"} tone="purple" /><StatCard icon={Trophy} eyebrow="Milestones" value={String(completedMilestones).padStart(2, "0")} detail="Little wins this season" tone="green" /></section>
          <section className="insight-grid"><div className="insight-card progress-insight"><div className="section-heading"><div><span className="overline">Your rhythm</span><h2>Progress, at a glance</h2></div><button className="icon-button subtle" onClick={() => toast("Your full history is coming soon")}><MoreHorizontal size={18} /></button></div><div className="progress-insight-body"><div className="big-ring"><CircularProgress value={Math.round(goals.reduce((sum, goal) => sum + progressOf(goal), 0) / Math.max(1, goals.length))} color="orange" size={150} /><span className="ring-caption">overall progress</span></div><div className="insight-copy"><div className="big-number">{formatCurrency(totalSavedUsd, "USD", true)}<span> saved in total</span></div><p>Your consistency is doing the heavy lifting. Keep this pace and you'll reach your next major target sooner than planned.</p><div className="insight-meta"><span><i className="dot orange" /> On track <b>{Math.max(1, goals.filter(goal => progressOf(goal) >= 60).length)}</b></span><span><i className="dot purple" /> In progress <b>{activeCount}</b></span></div></div></div></div><div className="insight-card trend-insight"><div className="section-heading"><div><span className="overline">Momentum</span><h2>Steady feels good</h2></div><span className="trend-badge"><TrendingUp size={14} /> +18.4%</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trendData} margin={{ top: 18, right: 0, left: -28, bottom: 0 }}><defs><linearGradient id="momentumFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e78345" stopOpacity={0.3} /><stop offset="100%" stopColor="#e78345" stopOpacity={0} /></linearGradient></defs><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#92958e", fontSize: 11 }} /><YAxis hide domain={[0, 80]} /><Tooltip cursor={{ stroke: "#d6d9d3", strokeDasharray: "4 4" }} contentStyle={{ borderRadius: 12, border: "1px solid #e6e8e2", boxShadow: "0 8px 20px rgba(25,35,28,.08)", fontSize: 12 }} /><Area type="monotone" dataKey="amount" stroke="#e78345" strokeWidth={2.5} fill="url(#momentumFill)" dot={false} activeDot={{ r: 5, fill: "#e78345", stroke: "#fff", strokeWidth: 3 }} /></AreaChart></ResponsiveContainer></div><div className="chart-foot"><span>Aug 2026</span><strong>Apr 2027</strong></div></div></section>
          <section className="goals-section" id="goals"><div className="section-heading goals-heading"><div><span className="overline">Your intentions</span><h2>Active goals <span>{goals.length}</span></h2></div><div className="goal-controls"><div className="segmented-control">{(["all", "in-progress", "completed"] as const).map(item => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item === "all" ? "All goals" : item === "in-progress" ? "In progress" : "Completed"}</button>)}</div><button className="secondary-button compact" onClick={() => setShowCreate(true)}><Plus size={15} /> New goal</button></div></div><div className="goals-layout"><div className="goal-list">{visibleGoals.length ? visibleGoals.map(goal => <GoalCard key={goal.id} goal={goal} selected={selectedId === goal.id} onSelect={() => setSelectedId(goal.id)} onToggleMilestone={milestoneId => toggleMilestone(goal.id, milestoneId)} onDelete={() => setGoalToDelete(goal)} />) : <div className="empty-state"><div className="empty-icon"><Search size={20} /></div><h3>No goals found</h3><p>Try a different search or create a new intention.</p><button className="primary-button" onClick={() => setShowCreate(true)}><Plus size={16} /> Create goal</button></div>}</div>{selectedGoal && <aside className="goal-detail"><div className="detail-header"><div><span className="overline">Selected goal</span><h3>{selectedGoal.name}</h3></div><GoalIconBadge goal={selectedGoal} large /></div><div className="detail-progress"><CircularProgress value={progressOf(selectedGoal)} color={selectedGoal.color} size={132} /><div><span className="detail-label">Target date</span><strong>{formatDate(selectedGoal.date)}</strong><small>{daysUntil(selectedGoal.date)} days to go</small></div></div><div className="detail-divider" /><div className="detail-section-title"><span>Milestones</span><small>{selectedGoal.milestones.filter(m => m.completed).length} of {selectedGoal.milestones.length} complete</small></div><div className="milestone-list">{selectedGoal.milestones.map((milestone, index) => <button className={`milestone-item ${milestone.completed ? "completed" : ""}`} key={milestone.id} onClick={() => toggleMilestone(selectedGoal.id, milestone.id)}><span className="milestone-dot">{milestone.completed ? <Check size={13} /> : String(index + 1).padStart(2, "0")}</span><span className="milestone-content"><strong>{milestone.name}</strong><small>{formatCurrency(milestone.target, selectedGoal.currency)} · {formatDate(milestone.date)}</small></span><ChevronDown size={15} /></button>)}</div><button className="detail-action" onClick={() => toast("Keep showing up", { description: "Editing saved amounts is on the way." })}><CircleDollarSign size={16} /> Update saved amount <ArrowUpRight size={15} /></button></aside>}</div></section>
          <footer className="app-footer"><span><span className="footer-mark">✦</span> Built for small, meaningful progress.</span><span>Private by default · Saved on this device</span></footer>
        </div>
      </main>
      {showCreate && <CreateGoalModal onClose={() => setShowCreate(false)} onCreate={createGoal} />}
      {goalToDelete && <ConfirmDialog isOpen onClose={() => setGoalToDelete(null)} title={`Delete ${goalToDelete.name}?`} description="This will permanently remove the goal and its milestones." confirmText="Delete goal" variant="destructive" onConfirm={() => void deleteGoal()} />}
      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} theme={theme} onToggleTheme={toggleTheme} databaseReady={databaseReady} />}
    </div>
  );
}
