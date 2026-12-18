import { useCallback, useEffect, useState } from 'react';
import {
  PlannerState,
  THEMES,
  ThemeId,
  getTodayKey,
  uid,
} from '../types/planner';

const STORAGE_KEY = 'planner1';

const DEFAULT_STATE: PlannerState = {
  sched: {},
  tpl: {},
  fixed: [],
  reviews: {},
  tasks: [],
  habits: [],
  subs: [],
  sessions: {},
  goal: 4,
  notes: [],
  myq: [],
  theme: 'emerald',
  prefs: {
    vibrate: true,
    notify: false,
    wakeLock: true,
    ambient: '',
  },
};

function renewRecurringTasks(state: PlannerState): PlannerState {
  const todayKey = getTodayKey();
  const now = new Date();
  const currentWeekStart = new Date(now);
  currentWeekStart.setDate(now.getDate() - now.getDay());
  currentWeekStart.setHours(0, 0, 0, 0);

  let changed = false;
  const tasks = state.tasks.map((task) => {
    if (!task.done || !task.rep || !task.dd) return task;
    if (task.rep === 'd' && task.dd < todayKey) {
      changed = true;
      return { ...task, done: false, dd: null };
    }
    if (task.rep === 'w') {
      const doneDate = new Date(task.dd + 'T00:00:00');
      if (doneDate < currentWeekStart) {
        changed = true;
        return { ...task, done: false, dd: null };
      }
    }
    return task;
  });

  return changed ? { ...state, tasks } : state;
}

function normalizeState(raw: unknown): PlannerState {
  if (!raw || typeof raw !== 'object') return DEFAULT_STATE;
  const data = raw as Partial<PlannerState>;

  const tasks = Array.isArray(data.tasks)
    ? data.tasks.map((t) => ({
        id: typeof t.id === 'string' ? t.id : uid(),
        text: String(t.text ?? ''),
        p: ([0, 1, 2].includes(Number(t.p)) ? Number(t.p) : 1) as 0 | 1 | 2,
        done: Boolean(t.done),
        dd: t.dd ?? null,
        rep: (t.rep === 'd' || t.rep === 'w' ? t.rep : '') as '' | 'd' | 'w',
      }))
    : [];

  const habits = Array.isArray(data.habits)
    ? data.habits.map((h) => ({
        id: typeof h.id === 'string' ? h.id : uid(),
        name: String((h as { name?: string; text?: string }).name ?? (h as { text?: string }).text ?? ''),
        days: Array.isArray(h.days) ? h.days.filter((d) => typeof d === 'string') : [],
      }))
    : [];

  const subs = Array.isArray(data.subs)
    ? data.subs.map((s) => ({
        id: typeof s.id === 'string' ? s.id : uid(),
        name: String(s.name ?? ''),
        date: String(s.date ?? ''),
        diff: Math.min(5, Math.max(1, Number(s.diff) || 3)),
        sessions: Number(s.sessions) || 0,
      }))
    : [];

  const fixed = Array.isArray(data.fixed)
    ? data.fixed.map((f) => ({
        id: typeof f.id === 'string' ? f.id : uid(),
        h: Number(f.h) || 6,
        t: String(f.t ?? ''),
      }))
    : [];

  const notes = Array.isArray(data.notes)
    ? data.notes.map((n) =>
        typeof n === 'string'
          ? { id: uid(), text: n }
          : { id: typeof n.id === 'string' ? n.id : uid(), text: String(n.text ?? '') }
      )
    : [];

  const merged: PlannerState = {
    sched: data.sched && typeof data.sched === 'object' ? data.sched : {},
    tpl: data.tpl && typeof data.tpl === 'object' ? data.tpl : {},
    fixed,
    reviews: data.reviews && typeof data.reviews === 'object' ? data.reviews : {},
    tasks,
    habits,
    subs,
    sessions: data.sessions && typeof data.sessions === 'object' ? data.sessions : {},
    goal: Math.min(20, Math.max(1, Number(data.goal) || 4)),
    notes,
    myq: Array.isArray(data.myq) ? data.myq.filter((q) => typeof q === 'string') : [],
    theme: THEMES.some((th) => th.id === data.theme) ? (data.theme as ThemeId) : 'emerald',
    prefs: {
      vibrate: data.prefs?.vibrate ?? true,
      notify: data.prefs?.notify ?? false,
      wakeLock: data.prefs?.wakeLock ?? true,
      ambient:
        data.prefs?.ambient === 'rain' ||
        data.prefs?.ambient === 'white' ||
        data.prefs?.ambient === 'brown'
          ? data.prefs.ambient
          : '',
    },
  };

  return renewRecurringTasks(merged);
}

function loadInitialState(): PlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return normalizeState(JSON.parse(raw));
  } catch {
    return DEFAULT_STATE;
  }
}

export function applyThemePalette(themeId: ThemeId) {
  const palette = THEMES.find((t) => t.id === themeId) ?? THEMES[0];
  const root = document.documentElement;
  root.style.setProperty('--bg', palette.bg);
  root.style.setProperty('--s1', palette.s1);
  root.style.setProperty('--s2', palette.s2);
  root.style.setProperty('--line', palette.line);
  root.style.setProperty('--ac', palette.ac);
  root.style.setProperty('--ac2', palette.ac2);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', palette.bg);
  }
}

export function usePlannerStore() {
  const [state, setState] = useState<PlannerState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    applyThemePalette(state.theme);
  }, [state.theme]);

  const updateState = useCallback((updater: (prev: PlannerState) => PlannerState) => {
    setState((prev) => updater(prev));
  }, []);

  const importJson = useCallback((jsonText: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(jsonText.trim());
      const normalized = normalizeState(parsed);
      setState(normalized);
      return { ok: true, message: 'تم استيراد النسخة الاحتياطية بنجاح · Backup imported' };
    } catch {
      return { ok: false, message: 'النص غير صالح للاستيراد · Invalid JSON backup' };
    }
  }, []);

  return { state, updateState, importJson };
}
