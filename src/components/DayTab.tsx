import React, { useMemo, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { PlannerState, formatHourLabel, getTodayKey, uid } from '../types/planner';

interface DayTabProps {
  state: PlannerState;
  updateState: (updater: (prev: PlannerState) => PlannerState) => void;
}

const HOURS = Array.from({ length: 18 }, (_, i) => i + 6); // 6 AM to 11 PM

export const DayTab: React.FC<DayTabProps> = ({ state, updateState }) => {
  const todayKey = getTodayKey();
  const weekday = new Date().getDay();
  const currentHour = new Date().getHours();

  const [tplSavedMsg, setTplSavedMsg] = useState('');
  const [fixedHour, setFixedHour] = useState<number>(6);
  const [fixedText, setFixedText] = useState('');

  const todayReview = state.reviews[todayKey] ?? { done: '', slowed: '' };
  const [revDone, setRevDone] = useState(todayReview.done);
  const [revSlowed, setRevSlowed] = useState(todayReview.slowed);
  const [revSavedMsg, setRevSavedMsg] = useState('');

  const daySchedule = useMemo(() => {
    const base = state.sched[todayKey] ?? state.tpl[weekday] ?? {};
    const merged: Record<number, string> = { ...base };
    state.fixed.forEach((f) => {
      if (!merged[f.h]) {
        merged[f.h] = f.t;
      }
    });
    return merged;
  }, [state.sched, state.tpl, state.fixed, todayKey, weekday]);

  const handleHourChange = (hour: number, value: string) => {
    updateState((prev) => {
      const existing = prev.sched[todayKey] ?? prev.tpl[weekday] ?? {};
      return {
        ...prev,
        sched: {
          ...prev.sched,
          [todayKey]: {
            ...existing,
            [hour]: value,
          },
        },
      };
    });
  };

  const handleSaveWeeklyTemplate = () => {
    updateState((prev) => ({
      ...prev,
      tpl: {
        ...prev.tpl,
        [weekday]: { ...daySchedule },
      },
    }));
    const enDay = new Date().toLocaleDateString('en', { weekday: 'long' });
    const arDay = new Date().toLocaleDateString('ar-EG', { weekday: 'long' });
    setTplSavedMsg(`اتحفظ لكل ${arDay} · Saved for every ${enDay}`);
  };

  const handleAddFixed = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = fixedText.trim();
    if (!trimmed) return;
    updateState((prev) => ({
      ...prev,
      fixed: [...prev.fixed, { id: uid(), h: fixedHour, t: trimmed }],
    }));
    setFixedText('');
  };

  const handleRemoveFixed = (id: string) => {
    updateState((prev) => ({
      ...prev,
      fixed: prev.fixed.filter((f) => f.id !== id),
    }));
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    updateState((prev) => ({
      ...prev,
      reviews: {
        ...prev.reviews,
        [todayKey]: {
          done: revDone.trim(),
          slowed: revSlowed.trim(),
        },
      },
    }));
    setRevSavedMsg('تم حفظ مراجعة اليوم · Saved');
    setTimeout(() => setRevSavedMsg(''), 2500);
  };

  const pastReviews = Object.entries(state.reviews)
    .filter(([k, v]) => k !== todayKey && (v.done || v.slowed))
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 4);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <section className="lg:col-span-7">
        <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
          جدول اليوم · Today’s schedule
        </h2>
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <button
              type="button"
              onClick={handleSaveWeeklyTemplate}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--s2)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)] active:scale-95 transition"
            >
              <Save className="h-4 w-4 text-[var(--ac)]" />
              <span>كرّره كل أسبوع · Repeat weekly</span>
            </button>
            {tplSavedMsg && (
              <span className="text-xs text-[var(--ac)]">{tplSavedMsg}</span>
            )}
          </div>

          <div className="space-y-1">
            {HOURS.map((hour) => {
              const isNow = hour === currentHour;
              return (
                <div
                  key={hour}
                  className={`flex items-center gap-2.5 rounded-xl px-2.5 py-1 transition ${
                    isNow
                      ? 'bg-[color-mix(in_srgb,var(--ac)_14%,transparent)] ring-1 ring-[color-mix(in_srgb,var(--ac)_40%,transparent)]'
                      : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <span
                    dir="ltr"
                    className={`w-16 shrink-0 text-left text-xs font-mono-num ${
                      isNow ? 'font-bold text-[var(--ac)]' : 'text-[var(--mut)]'
                    }`}
                  >
                    {formatHourLabel(hour)}
                  </span>
                  <input
                    type="text"
                    value={daySchedule[hour] ?? ''}
                    onChange={(e) => handleHourChange(hour, e.target.value)}
                    placeholder="—"
                    className="min-h-[40px] w-full bg-transparent text-sm text-[var(--tx)] placeholder:text-[#5b6377] focus:outline-none"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="lg:col-span-5 space-y-4">
        <section>
          <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
            مواعيد ثابتة · Fixed times
          </h2>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-4">
            <form onSubmit={handleAddFixed} className="flex flex-wrap gap-2">
              <select
                value={fixedHour}
                onChange={(e) => setFixedHour(Number(e.target.value))}
                dir="ltr"
                className="min-h-[44px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-2.5 text-xs font-mono-num text-[var(--tx)] focus:border-[var(--ac)] focus:outline-none"
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {formatHourLabel(h)}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={fixedText}
                onChange={(e) => setFixedText(e.target.value)}
                placeholder="مثلاً صلاة، تمرين · prayer, gym"
                className="min-h-[44px] flex-1 min-w-[140px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--tx)] placeholder:text-[#5b6377] focus:border-[var(--ac)] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="إضافة موعد ثابت"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--ac),var(--ac2))] px-3.5 text-[#04221a] font-bold active:scale-95 transition"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>

            {state.fixed.length > 0 ? (
              <div className="mt-3 divide-y divide-[var(--line)]">
                {state.fixed
                  .slice()
                  .sort((a, b) => a.h - b.h)
                  .map((item) => (
                    <div key={item.id} className="flex items-center gap-3 py-2">
                      <span dir="ltr" className="w-16 shrink-0 text-xs font-mono-num text-[var(--mut)]">
                        {formatHourLabel(item.h)}
                      </span>
                      <span className="flex-1 text-sm text-[var(--tx)]">{item.t}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFixed(item.id)}
                        aria-label="حذف"
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[var(--mut)] hover:text-[var(--hi)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-[var(--mut)]">
                المواعيد الثابتة تتكرر تلقائياً في جدول كل يوم.
              </p>
            )}
          </div>
        </section>

        <section>
          <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
            مراجعة آخر اليوم · Evening review
          </h2>
          <form
            onSubmit={handleSaveReview}
            className="rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-4 space-y-2.5"
          >
            <input
              type="text"
              value={revDone}
              onChange={(e) => setRevDone(e.target.value)}
              placeholder="إيه اللي خلّصته؟ · What I finished"
              className="min-h-[44px] w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--tx)] placeholder:text-[#5b6377] focus:border-[var(--ac)] focus:outline-none"
            />
            <input
              type="text"
              value={revSlowed}
              onChange={(e) => setRevSlowed(e.target.value)}
              placeholder="إيه اللي عطّلني؟ · What slowed me"
              className="min-h-[44px] w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--tx)] placeholder:text-[#5b6377] focus:border-[var(--ac)] focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[linear-gradient(135deg,var(--ac),var(--ac2))] px-5 text-sm font-bold text-[#04221a] active:scale-95 transition"
              >
                احفظ · Save
              </button>
              {revSavedMsg && <span className="text-xs text-[var(--ac)]">{revSavedMsg}</span>}
            </div>

            {pastReviews.length > 0 && (
              <div className="mt-3 pt-3 border-t border-[var(--line)] space-y-2">
                {pastReviews.map(([dateKey, rev]) => (
                  <div key={dateKey} className="text-xs text-[var(--mut)] space-y-0.5">
                    <div className="font-mono-num text-[var(--tx)]">{dateKey}</div>
                    {rev.done && <div>✓ {rev.done}</div>}
                    {rev.slowed && <div>! {rev.slowed}</div>}
                  </div>
                ))}
              </div>
            )}
          </form>
        </section>
      </div>
    </div>
  );
};
