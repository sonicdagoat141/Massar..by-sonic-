import React, { useMemo, useState } from 'react';
import { Play, Plus, Trash2 } from 'lucide-react';
import { PlannerState, daysUntil, uid } from '../types/planner';

interface StudyTabProps {
  state: PlannerState;
  updateState: (updater: (prev: PlannerState) => PlannerState) => void;
  onStartFocusForSubject: (subjectId: string) => void;
}

export const StudyTab: React.FC<StudyTabProps> = ({
  state,
  updateState,
  onStartFocusForSubject,
}) => {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [diff, setDiff] = useState(3);

  const sortedSubs = useMemo(() => {
    return [...state.subs].sort((a, b) => {
      const da = daysUntil(a.date) ?? 9999;
      const db = daysUntil(b.date) ?? 9999;
      return da - db || b.diff - a.diff;
    });
  }, [state.subs]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    updateState((prev) => ({
      ...prev,
      subs: [
        ...prev.subs,
        {
          id: uid(),
          name: trimmed,
          date,
          diff,
          sessions: 0,
        },
      ],
    }));
    setName('');
    setDate('');
    setDiff(3);
  };

  const deleteSubject = (id: string) => {
    updateState((prev) => ({
      ...prev,
      subs: prev.subs.filter((s) => s.id !== id),
    }));
  };

  return (
    <section>
      <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
        المذاكرة والامتحانات · Study & exams
      </h2>
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-4">
        <form onSubmit={handleAdd} className="flex flex-wrap gap-2 mb-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="المادة · Subject"
            className="min-h-[44px] flex-1 min-w-[150px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--tx)] placeholder:text-[#5b6377] focus:border-[var(--ac)] focus:outline-none"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-mono-num text-[var(--tx)] focus:border-[var(--ac)] focus:outline-none"
          />
          <select
            value={diff}
            onChange={(e) => setDiff(Number(e.target.value))}
            className="min-h-[44px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--tx)] focus:border-[var(--ac)] focus:outline-none"
          >
            <option value={1}>★1 سهل</option>
            <option value={2}>★2</option>
            <option value={3}>★3 متوسط</option>
            <option value={4}>★4</option>
            <option value={5}>★5 صعب</option>
          </select>
          <button
            type="submit"
            aria-label="إضافة مادة"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--ac),var(--ac2))] px-4 text-[#04221a] font-bold active:scale-95 transition"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>

        {sortedSubs.length === 0 ? (
          <div className="py-8 text-center text-sm text-[var(--mut)]">
            أضف موادك ومواعيد الامتحانات لمتابعة العد التنازلي وجلسات المذاكرة.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {sortedSubs.map((sub) => {
              const left = daysUntil(sub.date);
              let countdownLabel = 'بدون تاريخ';
              let countdownColor = 'var(--mut)';
              if (left !== null) {
                if (left < 0) {
                  countdownLabel = 'انتهى';
                } else if (left === 0) {
                  countdownLabel = 'اليوم!';
                  countdownColor = 'var(--hi)';
                } else if (left === 1) {
                  countdownLabel = 'غداً';
                  countdownColor = 'var(--hi)';
                } else if (left <= 7) {
                  countdownLabel = `باقي ${left} أيام`;
                  countdownColor = 'var(--md)';
                } else {
                  countdownLabel = `باقي ${left} يوم`;
                  countdownColor = 'var(--ac)';
                }
              }

              return (
                <div key={sub.id} className="flex items-center gap-3 py-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-[var(--tx)] truncate">
                      {sub.name}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--mut)] tabular-nums">
                      <span style={{ color: countdownColor }} className="font-semibold">
                        {countdownLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{'★'.repeat(sub.diff)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sub.sessions || 0} جلسة تركيز</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartFocusForSubject(sub.id)}
                    aria-label={`ابدأ جلسة تركيز لـ ${sub.name}`}
                    className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--s2)] px-3 text-xs font-semibold text-[var(--ac)] hover:border-[var(--ac)] active:scale-95 transition whitespace-nowrap"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>ذاكر الآن</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteSubject(sub.id)}
                    aria-label="حذف المادة"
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
