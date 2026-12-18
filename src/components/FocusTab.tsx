import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { AmbientSound, PlannerState, daysUntil, getTodayKey, uid } from '../types/planner';
import { AmbientAudioEngine, playCompletionBeep } from '../utils/audio';

interface FocusTabProps {
  state: PlannerState;
  updateState: (updater: (prev: PlannerState) => PlannerState) => void;
  selectedSubjectId: string;
  onSelectSubject: (id: string) => void;
}

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;
const RING_CIRCUMFERENCE = 2 * Math.PI * 104; // ~653.45

export const FocusTab: React.FC<FocusTabProps> = ({
  state,
  updateState,
  selectedSubjectId,
  onSelectSubject,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [isBreak, setIsBreak] = useState(false);
  const [running, setRunning] = useState(false);
  const [fullMode, setFullMode] = useState(false);
  const [noteInput, setNoteInput] = useState('');

  const audioEngineRef = useRef<AmbientAudioEngine | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const todayKey = getTodayKey();
  const todaySessions = state.sessions[todayKey] || 0;

  // Smart subject suggestion based on exam urgency and difficulty
  const suggestedSubject = useMemo(() => {
    if (state.subs.length === 0) return null;
    const scored = state.subs
      .map((s) => {
        const days = daysUntil(s.date);
        const effectiveDays = days === null ? 30 : Math.max(1, days);
        const score = (s.diff * 10) / effectiveDays;
        return { sub: s, days, score };
      })
      .sort((a, b) => b.score - a.score);
    return scored[0];
  }, [state.subs]);

  // Manage ambient audio while timer is running
  useEffect(() => {
    if (!audioEngineRef.current) {
      audioEngineRef.current = new AmbientAudioEngine();
    }
    if (running && state.prefs.ambient) {
      audioEngineRef.current.start(state.prefs.ambient);
    } else {
      audioEngineRef.current.stop();
    }
    return () => {
      audioEngineRef.current?.stop();
    };
  }, [running, state.prefs.ambient]);

  // Manage screen Wake Lock when timer is running
  useEffect(() => {
    let active = true;
    const manageWakeLock = async () => {
      if (running && state.prefs.wakeLock && 'wakeLock' in navigator) {
        try {
          const lock = await (navigator as unknown as {
            wakeLock: { request: (type: string) => Promise<{ release: () => Promise<void> }> };
          }).wakeLock.request('screen');
          if (active) {
            wakeLockRef.current = lock;
          } else {
            lock.release().catch(() => {});
          }
        } catch {
          // Wake lock unavailable
        }
      } else if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
    manageWakeLock();
    return () => {
      active = false;
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    };
  }, [running, state.prefs.wakeLock]);

  // Countdown tick
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Timer reached 0
        playCompletionBeep();
        if (state.prefs.vibrate && 'vibrate' in navigator) {
          navigator.vibrate([220, 120, 220]);
        }
        if (state.prefs.notify && 'Notification' in window && Notification.permission === 'granted') {
          new Notification(
            isBreak ? 'انتهت الاستراحة · Masaar' : 'أحسنت! جلسة تركيز مكتملة · Masaar',
            {
              body: isBreak ? 'حان وقت العودة للتركيز.' : 'خذ استراحة ٥ دقائق.',
              icon: '/pwa-192x192.png',
            }
          );
        }

        if (!isBreak) {
          // Record completed focus session
          updateState((s) => ({
            ...s,
            sessions: {
              ...s.sessions,
              [todayKey]: (s.sessions[todayKey] || 0) + 1,
            },
            subs:
              selectedSubjectId !== '-1'
                ? s.subs.map((sub) =>
                    sub.id === selectedSubjectId
                      ? { ...sub, sessions: (sub.sessions || 0) + 1 }
                      : sub
                  )
                : s.subs,
          }));
          setIsBreak(true);
          return BREAK_SECONDS;
        } else {
          setIsBreak(false);
          setRunning(false);
          return FOCUS_SECONDS;
        }
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, isBreak, selectedSubjectId, state.prefs.notify, state.prefs.vibrate, todayKey, updateState]);

  const totalDuration = isBreak ? BREAK_SECONDS : FOCUS_SECONDS;
  const progress = 1 - secondsLeft / totalDuration;
  const strokeOffset = RING_CIRCUMFERENCE * (1 - progress);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleToggleNotify = async (checked: boolean) => {
    if (checked && 'Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
    updateState((s) => ({ ...s, prefs: { ...s.prefs, notify: checked } }));
  };

  const handleReset = () => {
    setRunning(false);
    setIsBreak(false);
    setSecondsLeft(FOCUS_SECONDS);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    updateState((prev) => ({
      ...prev,
      notes: [...prev.notes, { id: uid(), text: trimmed }],
    }));
    setNoteInput('');
  };

  const handleDeleteNote = (id: string) => {
    updateState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const goalPercent = Math.min(100, Math.round((todaySessions / Math.max(1, state.goal)) * 100));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className={fullMode ? 'fixed inset-0 z-50 bg-[var(--bg)] flex flex-col items-center justify-center p-6 overflow-auto' : 'lg:col-span-7'}>
        {!fullMode && (
          <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
            التركيز · Focus
          </h2>
        )}
        <div
          className={
            fullMode
              ? 'w-full max-w-md text-center space-y-4'
              : 'rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-5 text-center space-y-4'
          }
        >
          {!fullMode && (
            <>
              <div className="flex flex-wrap justify-center gap-2">
                <select
                  value={selectedSubjectId}
                  onChange={(e) => onSelectSubject(e.target.value)}
                  className="min-h-[44px] max-w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--tx)] focus:border-[var(--ac)] focus:outline-none"
                >
                  <option value="-1">من غير مادة · No subject</option>
                  {state.subs.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>

                <select
                  value={state.prefs.ambient}
                  onChange={(e) =>
                    updateState((s) => ({
                      ...s,
                      prefs: { ...s.prefs, ambient: e.target.value as AmbientSound },
                    }))
                  }
                  className="min-h-[44px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--tx)] focus:border-[var(--ac)] focus:outline-none"
                >
                  <option value="">من غير صوت · Silent</option>
                  <option value="rain">مطر · Rain</option>
                  <option value="white">ضوضاء بيضاء · White</option>
                  <option value="brown">صوت عميق · Deep</option>
                </select>
              </div>

              {suggestedSubject && (
                <div className="text-xs text-[var(--mut)]">
                  المقترح الآن:{' '}
                  <button
                    type="button"
                    onClick={() => onSelectSubject(suggestedSubject.sub.id)}
                    className="font-semibold text-[var(--ac)] hover:underline"
                  >
                    {suggestedSubject.sub.name}
                  </button>
                  {suggestedSubject.days !== null && (
                    <span> · باقي {suggestedSubject.days} يوم</span>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--mut)]">
                <label className="inline-flex items-center gap-1.5 min-h-[36px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.prefs.vibrate}
                    onChange={(e) =>
                      updateState((s) => ({
                        ...s,
                        prefs: { ...s.prefs, vibrate: e.target.checked },
                      }))
                    }
                    className="h-4 w-4 accent-[var(--ac)]"
                  />
                  <span>اهتزاز · Vibrate</span>
                </label>
                <label className="inline-flex items-center gap-1.5 min-h-[36px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.prefs.notify}
                    onChange={(e) => handleToggleNotify(e.target.checked)}
                    className="h-4 w-4 accent-[var(--ac)]"
                  />
                  <span>إشعار · Notify</span>
                </label>
                <label className="inline-flex items-center gap-1.5 min-h-[36px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.prefs.wakeLock}
                    onChange={(e) =>
                      updateState((s) => ({
                        ...s,
                        prefs: { ...s.prefs, wakeLock: e.target.checked },
                      }))
                    }
                    className="h-4 w-4 accent-[var(--ac)]"
                  />
                  <span>شاشة صاحية · Wake</span>
                </label>
              </div>
            </>
          )}

          {/* Pomodoro Ring */}
          <div className="relative mx-auto h-[240px] w-[240px]">
            <svg width="240" height="240" className="-rotate-90">
              <defs>
                <linearGradient id="focusRingGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--ac)" />
                  <stop offset="100%" stopColor="var(--ac2)" />
                </linearGradient>
              </defs>
              <circle
                cx="120"
                cy="120"
                r="104"
                fill="none"
                stroke="var(--s2)"
                strokeWidth="12"
              />
              <circle
                cx="120"
                cy="120"
                r="104"
                fill="none"
                stroke="url(#focusRingGrad)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeOffset}
                className="transition-[stroke-dashoffset] duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-xs font-medium text-[var(--mut)] mb-1">
                {isBreak ? 'استراحة · Break' : 'تركيز · Focus'}
              </div>
              <div dir="ltr" className="text-5xl font-bold font-mono-num text-[var(--tx)]">
                {mins}:{secs}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="min-h-[48px] min-w-[140px] inline-flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,var(--ac),var(--ac2))] px-5 text-sm font-bold text-[#04221a] active:scale-95 transition"
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{running ? 'إيقاف مؤقت · Pause' : 'ابدأ · Start'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="إعادة ضبط المؤقت"
              className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--s2)] px-3.5 text-sm text-[var(--tx)] hover:border-[var(--ac)] active:scale-95 transition"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setFullMode((f) => !f)}
              aria-label={fullMode ? 'إنهاء وضع ملء الشاشة' : 'تركيز بملء الشاشة'}
              className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--s2)] px-3.5 text-sm text-[var(--tx)] hover:border-[var(--ac)] active:scale-95 transition"
            >
              {fullMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>

          {!fullMode && (
            <div className="pt-2 space-y-2.5">
              <div className="text-xs text-[var(--mut)] tabular-nums">
                جلسات اليوم: <strong className="text-[var(--tx)]">{todaySessions}</strong> /{' '}
                {state.goal} ({goalPercent}%)
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--s2)]">
                <div
                  className="h-full bg-[linear-gradient(90deg,var(--ac),var(--ac2))] transition-[width] duration-300"
                  style={{ width: `${goalPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-center gap-2 pt-1">
                <label htmlFor="goal-input" className="text-xs text-[var(--mut)]">
                  الهدف اليومي · Daily goal
                </label>
                <input
                  id="goal-input"
                  type="number"
                  min={1}
                  max={20}
                  value={state.goal}
                  onChange={(e) =>
                    updateState((s) => ({
                      ...s,
                      goal: Math.min(20, Math.max(1, Number(e.target.value) || 1)),
                    }))
                  }
                  className="min-h-[40px] w-16 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-2 text-center text-sm font-mono-num text-[var(--tx)] focus:border-[var(--ac)] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {!fullMode && (
        <section className="lg:col-span-5">
          <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
            ملاحظات سريعة · Parking lot
          </h2>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-4">
            <form onSubmit={handleAddNote} className="flex gap-2 mb-3">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="فكرة؟ اركنها هنا · Park an idea"
                className="min-h-[44px] flex-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--tx)] placeholder:text-[#5b6377] focus:border-[var(--ac)] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="حفظ الملاحظة"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--ac),var(--ac2))] px-4 text-[#04221a] font-bold active:scale-95 transition"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>

            {state.notes.length === 0 ? (
              <p className="text-xs text-[var(--mut)] py-4 text-center">
                اكتب أي فكرة تشتتك أثناء المذاكرة لتعود لها لاحقاً.
              </p>
            ) : (
              <div className="divide-y divide-[var(--line)]">
                {state.notes.map((note) => (
                  <div key={note.id} className="flex items-center gap-2 py-2.5">
                    <span className="flex-1 text-sm text-[var(--tx)]">{note.text}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(note.id)}
                      aria-label="حذف الملاحظة"
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[var(--mut)] hover:text-[var(--hi)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
