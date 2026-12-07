import { ref, update } from 'firebase/database';
import { db } from '../firebase';

export type MissionId = 'creative' | 'play' | 'explore';

export interface DailyMissionItem {
  id: MissionId;
  title: string;
  emoji: string;
  target: number;
  progress: number;
  reward: number;
  claimed: boolean;
  path: string;
  bgColor: string;
}

export interface DailyMissionState {
  date: string;
  streakCount: number;
  stampedWeekdays: number[]; // 0 = Sen, 1 = Sel, ... 6 = Min
  dailyStampClaimed: boolean;
  missions: DailyMissionItem[];
}

export const WEEKDAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayWeekdayIndex(): number {
  // JS getDay(): 0 = Sun, 1 = Mon ... 6 = Sat -> convert to 0 = Mon ... 6 = Sun
  const day = new Date().getDay();
  return day === 0 ? 6 : day - 1;
}

function createFreshMissions(): DailyMissionItem[] {
  return [
    {
      id: 'creative',
      title: 'Main Musik atau Mewarnai',
      emoji: '🎵',
      target: 1,
      progress: 0,
      reward: 5,
      claimed: false,
      path: '/music',
      bgColor: '#FCE4EC'
    },
    {
      id: 'play',
      title: 'Selesaikan 1 Puzzle / Kartu',
      emoji: '🧩',
      target: 1,
      progress: 0,
      reward: 5,
      claimed: false,
      path: '/puzzle',
      bgColor: '#EDE7F6'
    },
    {
      id: 'explore',
      title: 'Baca Dongeng / Belajar Warna',
      emoji: '📖',
      target: 1,
      progress: 0,
      reward: 5,
      claimed: false,
      path: '/stories',
      bgColor: '#E3F2FD'
    }
  ];
}

function getStorageKey(userId: string): string {
  return `Tadika_daily_${userId || 'guest'}`;
}

export function getDailyState(userId: string): DailyMissionState {
  const today = getTodayKey();
  const todayIdx = getTodayWeekdayIndex();
  const key = getStorageKey(userId);

  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as DailyMissionState;
      if (parsed.date === today && Array.isArray(parsed.missions)) {
        return parsed;
      }

      // New day: carry over streak & weekly stamps (reset stamps if Monday)
      const prevStamps = todayIdx === 0 ? [] : (parsed.stampedWeekdays || []);
      const nextState: DailyMissionState = {
        date: today,
        streakCount: parsed.streakCount || 0,
        stampedWeekdays: prevStamps,
        dailyStampClaimed: false,
        missions: createFreshMissions()
      };
      localStorage.setItem(key, JSON.stringify(nextState));
      return nextState;
    }
  } catch {
    // ignore storage errors
  }

  const initialState: DailyMissionState = {
    date: today,
    streakCount: 0,
    stampedWeekdays: [],
    dailyStampClaimed: false,
    missions: createFreshMissions()
  };

  try {
    localStorage.setItem(key, JSON.stringify(initialState));
  } catch {
    // ignore
  }
  return initialState;
}

function saveDailyState(userId: string, state: DailyMissionState): void {
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function recordMissionProgress(
  userId: string | null,
  missionId: MissionId,
  amount = 1
): DailyMissionState {
  const uid = userId || 'guest';
  const current = getDailyState(uid);
  const updatedMissions = current.missions.map((m) =>
    m.id === missionId
      ? { ...m, progress: Math.min(m.target, m.progress + amount) }
      : m
  );
  const next = { ...current, missions: updatedMissions };
  saveDailyState(uid, next);
  return next;
}

export function claimMissionReward(
  userId: string | null,
  missionId: MissionId
): { state: DailyMissionState; reward: number } {
  const uid = userId || 'guest';
  const current = getDailyState(uid);
  let reward = 0;

  const updatedMissions = current.missions.map((m) => {
    if (m.id === missionId && m.progress >= m.target && !m.claimed) {
      reward = m.reward;
      return { ...m, claimed: true };
    }
    return m;
  });

  const next = { ...current, missions: updatedMissions };
  saveDailyState(uid, next);
  return { state: next, reward };
}

export function claimDailyStamp(
  userId: string | null
): { state: DailyMissionState; reward: number } {
  const uid = userId || 'guest';
  const current = getDailyState(uid);
  if (current.dailyStampClaimed) {
    return { state: current, reward: 0 };
  }

  const todayIdx = getTodayWeekdayIndex();
  const stampedWeekdays = current.stampedWeekdays.includes(todayIdx)
    ? current.stampedWeekdays
    : [...current.stampedWeekdays, todayIdx];

  const next: DailyMissionState = {
    ...current,
    streakCount: current.streakCount + 1,
    stampedWeekdays,
    dailyStampClaimed: true
  };
  saveDailyState(uid, next);
  return { state: next, reward: 3 };
}

// Shared helper to award stars to Firebase + localStorage cache cleanly
export async function awardStars(
  userId: string | null,
  currentStars: number,
  amount: number
): Promise<number> {
  const newStars = (currentStars || 0) + amount;
  if (!userId) return newStars;

  try {
    const cached = localStorage.getItem('Tadika_users');
    if (cached) {
      const list = JSON.parse(cached);
      const updated = list.map((u: { id: string; stars?: number }) =>
        u.id === userId ? { ...u, stars: newStars } : u
      );
      localStorage.setItem('Tadika_users', JSON.stringify(updated));
    }
  } catch {
    // ignore
  }

  try {
    const userRef = ref(db, 'students/' + userId);
    await update(userRef, { stars: newStars });
  } catch (err) {
    console.error('Failed to sync stars:', err);
  }

  return newStars;
}
