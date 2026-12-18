export type TabId = 'day' | 'tasks' | 'focus' | 'habits' | 'study' | 'stats';

export type TaskPriority = 0 | 1 | 2;
export type TaskRepeat = '' | 'd' | 'w';
export type AmbientSound = '' | 'rain' | 'white' | 'brown';
export type ThemeId = 'emerald' | 'ocean' | 'amber' | 'violet';

export interface PlannerTask {
  id: string;
  text: string;
  p: TaskPriority;
  done: boolean;
  dd?: string | null;
  rep: TaskRepeat;
}

export interface PlannerHabit {
  id: string;
  name: string;
  days: string[];
}

export interface StudySubject {
  id: string;
  name: string;
  date: string;
  diff: number;
  sessions?: number;
}

export interface FixedTime {
  id: string;
  h: number;
  t: string;
}

export interface EveningReview {
  done: string;
  slowed: string;
}

export interface QuickNote {
  id: string;
  text: string;
}

export interface FocusPrefs {
  vibrate: boolean;
  notify: boolean;
  wakeLock: boolean;
  ambient: AmbientSound;
}

export interface PlannerState {
  sched: Record<string, Record<number, string>>;
  tpl: Record<number, Record<number, string>>;
  fixed: FixedTime[];
  reviews: Record<string, EveningReview>;
  tasks: PlannerTask[];
  habits: PlannerHabit[];
  subs: StudySubject[];
  sessions: Record<string, number>;
  goal: number;
  notes: QuickNote[];
  myq: string[];
  theme: ThemeId;
  prefs: FocusPrefs;
}

export const DEFAULT_QUOTES: string[] = [
  'Your phone won’t graduate for you. · موبايلك مش هيتخرج بدالك.',
  'Future you is watching. Don’t embarrass him. · نفسك بعد سنة بتتفرج عليك، متكسفهوش.',
  'Tired? So is everyone ahead of you. · تعبان؟ كل اللي سابقك تعبان برضه.',
  'Comfort is a slow way to lose. · الراحة طريقة بطيئة للخسارة.',
  'The exam won’t study itself. · الامتحان مش هيذاكر نفسه.',
  'Scrolling again? Bold choice. · سكرول تاني؟ قرار جريء.',
  'Motivation is a myth. Open the book anyway. · الحماس كذبة، افتح الكتاب وخلاص.',
  'Five minutes now beats five hours of regret. · خمس دقايق دلوقتي أحسن من خمس ساعات ندم.',
  'Discipline is choosing what you want most over what you want now. · الانضباط إنك تختار اللي عاوزه أكتر مش اللي عاوزه دلوقتي.',
  'Nobody is coming to study for you. · محدش جاي يذاكر بدالك.',
  'Your bed will still be there after the exam. · سريرك هيفضل مستنيك بعد الامتحان.',
  'Small steps every day beat big plans on Friday. · خطوة صغيرة كل يوم أحسن من خطة كبيرة يوم الجمعة.',
  'You didn’t come this far to only come this far. · مجيتش لحد هنا عشان توقف هنا.',
  'Done is better than perfect. Start ugly. · المخلّص أحسن من المثالي، ابدأ وخلاص.',
  'Excuses don’t grade papers. · الأعذار مش بتصحح ورق.',
  'Be the student your future self thanks. · كن الطالب اللي نفسك المستقبلية تشكره.',
  'One more page. Then another. · صفحة كمان، وبعدها واحدة كمان.',
  'The best time to start was yesterday. The next best is now. · أحسن وقت كان إمبارح، والتاني دلوقتي.',
  'Sweat now, shine later. · تعب دلوقتي، وتألق بعدين.',
  'Your competition is already studying. · منافسك بيذاكر دلوقتي.',
  'Procrastination is a loan with brutal interest. · التأجيل دين فايدته قاسية.',
  'You can rest when the exam is behind you. · هتريح لما الامتحان يبقى وراك.',
  'Phone down. Book up. · الموبايل تحت، والكتاب فوق.',
  'Every study hour is a vote for your future. · كل ساعة مذاكرة صوت لمستقبلك.',
  'You’re closer than you were yesterday. · انت أقرب من إمبارح.',
  'Stubborn about goals, flexible about methods. · عنيد في هدفك، مرن في طريقتك.',
  'Silence doubt with action. · اسكت الشك بالعمل.',
  'A tired champion still shows up. · البطل التعبان برضه بيحضر.',
  'Make it so good they can’t ignore it. · خليه ممتاز لدرجة محدش يتجاهله.',
  'Boring today, proud tomorrow. · ممل النهارده، فخور بكرة.',
];

export interface ThemePalette {
  id: ThemeId;
  label: string;
  bg: string;
  s1: string;
  s2: string;
  line: string;
  ac: string;
  ac2: string;
}

export const THEMES: ThemePalette[] = [
  {
    id: 'emerald',
    label: 'مسار الأصلي · Emerald',
    bg: '#0b0d12',
    s1: '#141821',
    s2: '#1b2030',
    line: '#252b3b',
    ac: '#6ee7a8',
    ac2: '#38bdf8',
  },
  {
    id: 'ocean',
    label: 'أزرق ليلي · Ocean',
    bg: '#08101a',
    s1: '#101b29',
    s2: '#172538',
    line: '#22344d',
    ac: '#38bdf8',
    ac2: '#818cf8',
  },
  {
    id: 'amber',
    label: 'عنبر دافئ · Amber',
    bg: '#110e0a',
    s1: '#1b1711',
    s2: '#262018',
    line: '#382f23',
    ac: '#fbbf24',
    ac2: '#fb7185',
  },
  {
    id: 'violet',
    label: 'ليل هادئ · Indigo',
    bg: '#0d0c16',
    s1: '#161426',
    s2: '#201d36',
    line: '#2f2b4d',
    ac: '#a78bfa',
    ac2: '#38bdf8',
  },
];

export function formatDateKey(d: Date): string {
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

export function getDaysAgoKeys(count: number): string[] {
  const keys: string[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    keys.push(formatDateKey(d));
  }
  return keys;
}

export function daysUntil(dateStr: string): number | null {
  if (!dateStr) return null;
  const target = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24));
}

export function computeHabitStreak(days: string[]): number {
  const set = new Set(days);
  const now = new Date();
  const todayKey = formatDateKey(now);
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!set.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (set.has(formatDateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function formatHourLabel(hour: number): string {
  const h12 = hour % 12 || 12;
  return `${h12}:00 ${hour < 12 ? 'AM' : 'PM'}`;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
