import React, { useMemo, useState } from 'react';
import { Check, Plus, Repeat, Trash2 } from 'lucide-react';
import {
  PlannerState,
  TaskPriority,
  TaskRepeat,
  getTodayKey,
  uid,
} from '../types/planner';

interface TasksTabProps {
  state: PlannerState;
  updateState: (updater: (prev: PlannerState) => PlannerState) => void;
}

const PRIORITY_META: Record<TaskPriority, { label: string; color: string }> = {
  0: { label: 'مهم · High', color: 'var(--hi)' },
  1: { label: 'عادي · Normal', color: 'var(--md)' },
  2: { label: 'مؤجل · Low', color: 'var(--lo)' },
};

export const TasksTab: React.FC<TasksTabProps> = ({ state, updateState }) => {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<TaskPriority>(1);
  const [repeat, setRepeat] = useState<TaskRepeat>('');

  const sortedTasks = useMemo(() => {
    return [...state.tasks].sort((a, b) => Number(a.done) - Number(b.done) || a.p - b.p);
  }, [state.tasks]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    updateState((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        {
          id: uid(),
          text: trimmed,
          p: priority,
          done: false,
          dd: null,
          rep: repeat,
        },
      ],
    }));
    setText('');
  };

  const toggleTask = (id: string) => {
    const todayKey = getTodayKey();
    updateState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id
          ? { ...t, done: !t.done, dd: !t.done ? todayKey : null }
          : t
      ),
    }));
  };

  const deleteTask = (id: string) => {
    updateState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  return (
    <section>
      <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
        المهام · Tasks
      </h2>
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-4">
        <form onSubmit={handleAdd} className="flex flex-wrap gap-2 mb-4">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="مهمة جديدة · New task"
            className="min-h-[44px] flex-1 min-w-[180px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--tx)] placeholder:text-[#5b6377] focus:border-[var(--ac)] focus:outline-none"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value) as TaskPriority)}
            className="min-h-[44px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--tx)] focus:border-[var(--ac)] focus:outline-none"
          >
            <option value={0}>مهم · High</option>
            <option value={1}>عادي · Normal</option>
            <option value={2}>مؤجل · Low</option>
          </select>
          <select
            value={repeat}
            onChange={(e) => setRepeat(e.target.value as TaskRepeat)}
            className="min-h-[44px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--tx)] focus:border-[var(--ac)] focus:outline-none"
          >
            <option value="">مرة · Once</option>
            <option value="d">يومي · Daily</option>
            <option value="w">أسبوعي · Weekly</option>
          </select>
          <button
            type="submit"
            aria-label="إضافة مهمة"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--ac),var(--ac2))] px-4 text-[#04221a] font-bold active:scale-95 transition"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>

        {sortedTasks.length === 0 ? (
          <div className="py-8 text-center text-sm text-[var(--mut)]">
            لا توجد مهام بعد — أضف أول مهمة ليومك.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {sortedTasks.map((task) => {
              const meta = PRIORITY_META[task.p];
              return (
                <div
                  key={task.id}
                  className="flex items-center gap-3 py-2.5 px-1 rounded-lg hover:bg-white/[0.02]"
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.done ? 'تراجع عن الإتمام' : 'إتمام المهمة'}
                    className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition`}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-lg border transition ${
                        task.done
                          ? 'border-[var(--ac)] bg-[var(--ac)] text-[#04221a]'
                          : 'border-[var(--line)] bg-[var(--bg)]'
                      }`}
                    >
                      {task.done && <Check className="h-4 w-4 stroke-[2.8]" />}
                    </span>
                  </button>

                  <div className="flex-1 min-w-0">
                    <div
                      className={`text-sm leading-snug ${
                        task.done ? 'line-through text-[var(--mut)]' : 'text-[var(--tx)]'
                      }`}
                    >
                      {task.text}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[var(--mut)]">
                      <span style={{ color: meta.color }}>{meta.label}</span>
                      {task.rep && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Repeat className="h-3 w-3" />
                            {task.rep === 'd' ? 'يومي · Daily' : 'أسبوعي · Weekly'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label="حذف المهمة"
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
