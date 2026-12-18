import React, { useState } from 'react';
import { Check, Flame, Plus, Trash2 } from 'lucide-react';
import {
  PlannerState,
  computeHabitStreak,
  getDaysAgoKeys,
  getTodayKey,
  uid,
} from '../types/planner';

interface HabitsTabProps {
  state: PlannerState;
  updateState: (updater: (prev: PlannerState) => PlannerState) => void;
}

export const HabitsTab: React.FC<HabitsTabProps> = ({ state, updateState }) => {
  const [name, setName] = useState('');
  const todayKey = getTodayKey();
  const last7 = getDaysAgoKeys(7);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    updateState((prev) => ({
      ...prev,
      habits: [...prev.habits, { id: uid(), name: trimmed, days: [] }],
    }));
    setName('');
  };

  const toggleToday = (id: string) => {
    updateState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h;
        const exists = h.days.includes(todayKey);
        return {
          ...h,
          days: exists ? h.days.filter((d) => d !== todayKey) : [...h.days, todayKey],
        };
      }),
    }));
  };

  const deleteHabit = (id: string) => {
    updateState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  };

  return (
    <section>
      <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
        العادات · Habits
      </h2>
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-4">
        <form onSubmit={handleAdd} className="flex gap-2 mb-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="عادة جديدة · New habit"
            className="min-h-[44px] flex-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--tx)] placeholder:text-[#5b6377] focus:border-[var(--ac)] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="إضافة عادة"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--ac),var(--ac2))] px-4 text-[#04221a] font-bold active:scale-95 transition"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>

        {state.habits.length === 0 ? (
          <div className="py-8 text-center text-sm text-[var(--mut)]">
            أضف عاداتك اليومية لتتبع سلسلتك المتواصلة.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {state.habits.map((habit) => {
              const doneToday = habit.days.includes(todayKey);
              const streak = computeHabitStreak(habit.days);
              return (
                <div key={habit.id} className="flex items-center gap-3 py-3">
                  <button
                    type="button"
                    onClick={() => toggleToday(habit.id)}
                    aria-label={doneToday ? 'إلغاء تسجيل اليوم' : 'تسجيل عادة اليوم'}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl"
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-xl border transition ${
                        doneToday
                          ? 'border-[var(--ac)] bg-[var(--ac)] text-[#04221a]'
                          : 'border-[var(--line)] bg-[var(--bg)]'
                      }`}
                    >
                      {doneToday && <Check className="h-4 w-4 stroke-[2.8]" />}
                    </span>
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[var(--tx)] truncate">
                      {habit.name}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[var(--mut)]">
                      <span className="inline-flex items-center gap-1 tabular-nums text-[var(--md)]">
                        <Flame className="h-3.5 w-3.5" />
                        {streak} يوم متتالي
                      </span>
                      <span aria-hidden="true">·</span>
                      <div className="flex items-center gap-1" title="آخر 7 أيام">
                        {last7.map((d) => (
                          <span
                            key={d}
                            className={`h-2 w-2 rounded-xs ${
                              habit.days.includes(d)
                                ? 'bg-[var(--ac)]'
                                : 'bg-[var(--s2)]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteHabit(habit.id)}
                    aria-label="حذف العادة"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[var(--mut)] hover:text-[var(--hi)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
