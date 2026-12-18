import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Plus,
  Repeat,
  Timer,
} from 'lucide-react';
import { DayTab } from './components/DayTab';
import { FocusTab } from './components/FocusTab';
import { HabitsTab } from './components/HabitsTab';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallBar';
import { StatsTab } from './components/StatsTab';
import { StudyTab } from './components/StudyTab';
import { TasksTab } from './components/TasksTab';
import { usePlannerStore } from './hooks/usePlannerStore';
import { DEFAULT_QUOTES, TabId, daysUntil, getTodayKey } from './types/planner';

const TABS: {
  id: TabId;
  en: string;
  ar: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'day', en: 'Day', ar: 'اليوم', Icon: Clock },
  { id: 'tasks', en: 'Tasks', ar: 'المهام', Icon: CheckCircle2 },
  { id: 'focus', en: 'Focus', ar: 'التركيز', Icon: Timer },
  { id: 'habits', en: 'Habits', ar: 'العادات', Icon: Repeat },
  { id: 'study', en: 'Study', ar: 'المذاكرة', Icon: BookOpen },
  { id: 'stats', en: 'Stats', ar: 'الإحصائيات', Icon: BarChart3 },
];

export default function App() {
  const { state, updateState, importJson } = usePlannerStore();
  const [activeTab, setActiveTab] = useState<TabId>('day');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('-1');
  const [quoteIdx, setQuoteIdx] = useState<number>(() =>
    Math.floor(Math.random() * DEFAULT_QUOTES.length)
  );
  const [customQuote, setCustomQuote] = useState('');

  const todayKey = getTodayKey();
  const hour = new Date().getHours();
  const greeting =
    hour < 5
      ? 'لسه صاحي؟'
      : hour < 12
        ? 'صباح الخير'
        : hour < 18
          ? 'نهارك سعيد'
          : 'مساء الخير';
  const formattedDate = `${greeting} · ${new Date().toLocaleDateString('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })}`;

  const allQuotes = useMemo(
    () => DEFAULT_QUOTES.concat(state.myq),
    [state.myq]
  );
  const currentQuote = allQuotes[quoteIdx % allQuotes.length];

  const handleAddQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customQuote.trim();
    if (!trimmed) return;
    updateState((prev) => ({ ...prev, myq: [...prev.myq, trimmed] }));
    setCustomQuote('');
    setQuoteIdx(allQuotes.length);
  };

  const upcomingExam = useMemo(() => {
    return state.subs
      .map((s) => ({ sub: s, left: daysUntil(s.date) }))
      .filter((x): x is { sub: typeof x.sub; left: number } => x.left !== null && x.left >= 0 && x.left <= 7)
      .sort((a, b) => a.left - b.left)[0];
  }, [state.subs]);

  const tasksDone = state.tasks.filter((t) => t.done).length;
  const focusCount = state.sessions[todayKey] || 0;
  const habitsDone = state.habits.filter((h) => h.days.includes(todayKey)).length;

  const handleStartFocusForSubject = (subId: string) => {
    setSelectedSubjectId(subId);
    setActiveTab('focus');
  };

  return (
    <div className="min-h-screen pb-24">
      <div className="mx-auto max-w-5xl px-4 pt-4">
        <OfflineIndicator />

        {/* Header */}
        <header className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-[linear-gradient(135deg,var(--ac),var(--ac2))] grid place-items-center">
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M4 20C8 20 8 12 12 12S16 4 20 4"
                  fill="none"
                  stroke="#04221a"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle cx="20" cy="4" r="2.2" fill="#04221a" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--tx)] truncate">
                Masaar · مسار
              </h1>
              <div className="text-xs text-[var(--mut)] truncate">{formattedDate}</div>
            </div>
          </div>

          <PWAInstallButton compact />
        </header>

        {/* Top Overview Grid: Hero SVG + Quote + Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mb-5">
          <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-[var(--line)]">
            <svg
              viewBox="0 0 320 110"
              className="block h-full w-full min-h-[110px]"
              preserveAspectRatio="xMidYMid slice"
              aria-label="Plan the day. Own the path."
            >
              <defs>
                <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#12304a" />
                  <stop offset="1" stopColor="#1b1a3a" />
                </linearGradient>
              </defs>
              <rect width="320" height="110" fill="url(#hg)" />
              <circle cx="262" cy="30" r="14" fill="#fbbf24" opacity=".9" />
              <path
                d="M0 110L70 55L120 90L190 40L260 95L320 70V110Z"
                fill="#0b0d12"
                opacity=".85"
              />
              <path
                d="M40 110C110 95 90 70 160 62S230 50 190 40"
                fill="none"
                stroke="#6ee7a8"
                strokeWidth="3"
                strokeDasharray="2 6"
                strokeLinecap="round"
              />
              <path d="M190 40V22L206 28L190 34" fill="#6ee7a8" />
              <text
                x="16"
                y="28"
                fill="#eef0f6"
                fontSize="14"
                fontWeight="700"
                fontFamily="Plus Jakarta Sans, system-ui, Arial"
              >
                Plan the day. Own the path.
              </text>
              <text
                x="16"
                y="48"
                fill="#8a92a6"
                fontSize="12"
                fontFamily="Cairo, system-ui, Arial"
              >
                نظّم يومك، واكسب مسارك
              </text>
            </svg>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-3">
            {upcomingExam && (
              <div className="rounded-2xl border border-[var(--hi)]/60 bg-[linear-gradient(135deg,#2a1520,#1b2030)] px-4 py-2.5 text-xs sm:text-sm font-medium text-[var(--tx)] flex items-center justify-between gap-2">
                <span>
                  امتحان قريب: <strong className="text-[var(--hi)]">{upcomingExam.sub.name}</strong>
                </span>
                <span className="tabular-nums text-[var(--hi)] font-bold">
                  {upcomingExam.left === 0
                    ? 'اليوم!'
                    : upcomingExam.left === 1
                      ? 'غداً!'
                      : `باقي ${upcomingExam.left} أيام`}
                </span>
              </div>
            )}

            <div className="rounded-2xl border border-[#4a2330] bg-[linear-gradient(135deg,#2a1520,#1b2030)] p-3.5">
              <div className="text-sm font-medium leading-relaxed text-[var(--tx)]">
                {currentQuote}
              </div>
              <form onSubmit={handleAddQuote} className="mt-2.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuoteIdx((i) => (i + 1) % allQuotes.length)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--s2)] px-3 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)] whitespace-nowrap"
                >
                  <Flame className="h-3.5 w-3.5 text-[var(--md)]" />
                  <span>كمان · Another</span>
                </button>
                <input
                  type="text"
                  value={customQuote}
                  onChange={(e) => setCustomQuote(e.target.value)}
                  placeholder="جملتك أنت · Your own line"
                  className="min-h-[40px] flex-1 min-w-[140px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--tx)] placeholder:text-[#5b6377] focus:border-[var(--ac)] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="إضافة جملة تحفيزية"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--s2)] text-[var(--tx)] hover:border-[var(--ac)]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Summary strip */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('tasks')}
                className="rounded-xl border border-[var(--line)] bg-[var(--s1)] p-2.5 text-center hover:border-[var(--ac)] transition"
              >
                <b className="block text-lg font-bold font-mono-num text-[var(--tx)] tabular-nums">
                  {tasksDone}/{state.tasks.length}
                </b>
                <span className="text-[11px] text-[var(--mut)]">مهام · Tasks</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('focus')}
                className="rounded-xl border border-[var(--line)] bg-[var(--s1)] p-2.5 text-center hover:border-[var(--ac)] transition"
              >
                <b className="block text-lg font-bold font-mono-num text-[var(--tx)] tabular-nums">
                  {focusCount}/{state.goal}
                </b>
                <span className="text-[11px] text-[var(--mut)]">تركيز · Focus</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('habits')}
                className="rounded-xl border border-[var(--line)] bg-[var(--s1)] p-2.5 text-center hover:border-[var(--ac)] transition"
              >
                <b className="block text-lg font-bold font-mono-num text-[var(--tx)] tabular-nums">
                  {habitsDone}/{state.habits.length}
                </b>
                <span className="text-[11px] text-[var(--mut)]">عادات · Habits</span>
              </button>
            </div>
          </div>
        </div>

        {/* Active Section */}
        <main>
          {activeTab === 'day' && <DayTab state={state} updateState={updateState} />}
          {activeTab === 'tasks' && <TasksTab state={state} updateState={updateState} />}
          {activeTab === 'focus' && (
            <FocusTab
              state={state}
              updateState={updateState}
              selectedSubjectId={selectedSubjectId}
              onSelectSubject={setSelectedSubjectId}
            />
          )}
          {activeTab === 'habits' && <HabitsTab state={state} updateState={updateState} />}
          {activeTab === 'study' && (
            <StudyTab
              state={state}
              updateState={updateState}
              onStartFocusForSubject={handleStartFocusForSubject}
            />
          )}
          {activeTab === 'stats' && (
            <StatsTab
              state={state}
              updateState={updateState}
              onImportJson={importJson}
            />
          )}
        </main>
      </div>

      {/* Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="التنقل الرئيسي"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--line)] bg-[var(--bg)]/90 backdrop-blur-md px-2 pt-1.5 pb-safe"
      >
        <div className="mx-auto flex max-w-xl items-center justify-around gap-1">
          {TABS.map(({ id, en, ar, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative min-h-[48px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 transition whitespace-nowrap ${
                  active
                    ? 'bg-[color-mix(in_srgb,var(--ac)_12%,transparent)] text-[var(--ac)]'
                    : 'text-[var(--mut)] hover:text-[var(--tx)]'
                }`}
              >
                {active && (
                  <span className="absolute -top-1.5 h-0.5 w-7 rounded-full bg-[var(--ac)]" />
                )}
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-semibold leading-none">{ar}</span>
                <span className="text-[9px] opacity-75 leading-none">{en}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
