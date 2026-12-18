import React, { useMemo, useState } from 'react';
import { Copy, Download, Upload } from 'lucide-react';
import {
  PlannerState,
  THEMES,
  computeHabitStreak,
  getDaysAgoKeys,
} from '../types/planner';
import { PWAInstallButton } from './PWAInstallBar';

interface StatsTabProps {
  state: PlannerState;
  updateState: (updater: (prev: PlannerState) => PlannerState) => void;
  onImportJson: (json: string) => { ok: boolean; message: string };
}

export const StatsTab: React.FC<StatsTabProps> = ({
  state,
  updateState,
  onImportJson,
}) => {
  const [backupText, setBackupText] = useState('');
  const [backupMsg, setBackupMsg] = useState('');

  const last7Keys = useMemo(() => getDaysAgoKeys(7), []);

  const weeklySummary = useMemo(() => {
    const totalSessions = last7Keys.reduce((acc, k) => acc + (state.sessions[k] || 0), 0);
    const totalMinutes = totalSessions * 25;
    const tasksDone = state.tasks.filter((t) => t.done).length;
    const habitChecks = state.habits.reduce(
      (acc, h) => acc + last7Keys.filter((d) => h.days.includes(d)).length,
      0
    );
    const maxStreak = state.habits.reduce(
      (max, h) => Math.max(max, computeHabitStreak(h.days)),
      0
    );
    return { totalSessions, totalMinutes, tasksDone, habitChecks, maxStreak };
  }, [last7Keys, state.habits, state.sessions, state.tasks]);

  const maxDaySession = Math.max(
    state.goal,
    ...last7Keys.map((k) => state.sessions[k] || 0),
    1
  );

  const handleExport = () => {
    const serialized = JSON.stringify(state);
    setBackupText(serialized);
    setBackupMsg('تم التصدير في المربع بالأسفل — انسخه واحفظه في مكان آمن.');
  };

  const handleCopy = async () => {
    const text = backupText || JSON.stringify(state);
    setBackupText(text);
    try {
      await navigator.clipboard.writeText(text);
      setBackupMsg('تم نسخ النسخة الاحتياطية للحافظة · Copied');
    } catch {
      setBackupMsg('تم تجهيز النص بالأسفل — يمكنك تحديده ونسخه.');
    }
  };

  const handleImport = () => {
    if (!backupText.trim()) {
      setBackupMsg('الصق نص النسخة الاحتياطية أولاً.');
      return;
    }
    const res = onImportJson(backupText);
    setBackupMsg(res.message);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-6 space-y-4">
        <section>
          <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
            آخر 7 أيام · Last 7 days
          </h2>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-4 space-y-2.5">
            {last7Keys.map((key) => {
              const count = state.sessions[key] || 0;
              const pct = Math.round((count / maxDaySession) * 100);
              const dateObj = new Date(key + 'T00:00:00');
              const dayName = dateObj.toLocaleDateString('ar-EG', { weekday: 'short' });
              return (
                <div key={key} className="flex items-center gap-3 text-xs">
                  <span className="w-16 shrink-0 text-[var(--mut)]">{dayName}</span>
                  <div className="flex-1 h-2.5 overflow-hidden rounded-full bg-[var(--s2)]">
                    <div
                      className="h-full rounded-full bg-[linear-gradient(90deg,var(--ac),var(--ac2))]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-12 text-left font-mono-num text-[var(--tx)] tabular-nums">
                    {count} جلسة
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
            التقرير الأسبوعي · Weekly report
          </h2>
          <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-4">
            <div className="rounded-xl bg-[var(--bg)] border border-[var(--line)] p-3">
              <div className="text-xl font-bold font-mono-num text-[var(--ac)]">
                {weeklySummary.totalSessions}
              </div>
              <div className="text-xs text-[var(--mut)] mt-0.5">
                جلسة تركيز ({weeklySummary.totalMinutes} د)
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg)] border border-[var(--line)] p-3">
              <div className="text-xl font-bold font-mono-num text-[var(--ac2)]">
                {weeklySummary.tasksDone}
              </div>
              <div className="text-xs text-[var(--mut)] mt-0.5">مهمة مكتملة</div>
            </div>
            <div className="rounded-xl bg-[var(--bg)] border border-[var(--line)] p-3">
              <div className="text-xl font-bold font-mono-num text-[var(--md)]">
                {weeklySummary.habitChecks}
              </div>
              <div className="text-xs text-[var(--mut)] mt-0.5">التزام عادات الأسبوع</div>
            </div>
            <div className="rounded-xl bg-[var(--bg)] border border-[var(--line)] p-3">
              <div className="text-xl font-bold font-mono-num text-[var(--tx)]">
                {weeklySummary.maxStreak}
              </div>
              <div className="text-xs text-[var(--mut)] mt-0.5">أطول سلسلة أيام</div>
            </div>
          </div>
        </section>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <section>
          <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
            تثبيت التطبيق · Install App
          </h2>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-4 space-y-3">
            <p className="text-xs leading-relaxed text-[var(--mut)]">
              يعمل مسار الآن كتطبيق مستقل (PWA) بأيقونة على الشاشة الرئيسية وبدون شريط متصفح وبدون إنترنت.
            </p>
            <PWAInstallButton />
          </div>
        </section>

        <section>
          <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
            الثيم · Theme
          </h2>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-4">
            <div className="grid grid-cols-2 gap-2">
              {THEMES.map((theme) => {
                const active = state.theme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => updateState((s) => ({ ...s, theme: theme.id }))}
                    className={`min-h-[44px] flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-[var(--ac)] bg-[var(--s2)] text-[var(--tx)]'
                        : 'border-[var(--line)] bg-[var(--bg)] text-[var(--mut)] hover:text-[var(--tx)]'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${theme.ac}, ${theme.ac2})`,
                      }}
                    />
                    <span className="truncate">{theme.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--mut)]">
            نسخة احتياطية · Backup
          </h2>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--s1)] p-4 space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--s2)] px-3.5 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)]"
              >
                <Download className="h-4 w-4" />
                <span>تصدير · Export</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--s2)] px-3.5 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)]"
              >
                <Copy className="h-4 w-4" />
                <span>نسخ · Copy</span>
              </button>
              <button
                type="button"
                onClick={handleImport}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[linear-gradient(135deg,var(--ac),var(--ac2))] px-3.5 text-xs font-bold text-[#04221a]"
              >
                <Upload className="h-4 w-4" />
                <span>استيراد · Import</span>
              </button>
            </div>
            <textarea
              rows={4}
              value={backupText}
              onChange={(e) => setBackupText(e.target.value)}
              dir="ltr"
              placeholder="Export, copy this text and keep it. Paste it here and press Import on a new device."
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--tx)] placeholder:text-[#5b6377] focus:border-[var(--ac)] focus:outline-none"
            />
            {backupMsg && <div className="text-xs text-[var(--ac)]">{backupMsg}</div>}
          </div>
        </section>
      </div>
    </div>
  );
};
