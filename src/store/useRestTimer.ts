import { create } from 'zustand';

interface RestTimerState {
  /** Epoch ms when the timer reaches zero; null when paused or idle. */
  endsAt: number | null;
  /** Remaining ms while paused. */
  pausedRemaining: number | null;
  duration: number;
  label: string;
  start: (seconds: number, label: string) => void;
  adjust: (seconds: number) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

export const useRestTimer = create<RestTimerState>()((set, get) => ({
  endsAt: null,
  pausedRemaining: null,
  duration: 0,
  label: '',

  start: (seconds, label) =>
    set({ endsAt: Date.now() + seconds * 1000, pausedRemaining: null, duration: seconds * 1000, label }),

  adjust: (seconds) => {
    const { endsAt, pausedRemaining, duration } = get();
    const delta = seconds * 1000;
    if (endsAt !== null) {
      const nextEnd = Math.max(Date.now() + 1000, endsAt + delta);
      set({ endsAt: nextEnd, duration: Math.max(1000, duration + delta) });
    } else if (pausedRemaining !== null) {
      set({ pausedRemaining: Math.max(1000, pausedRemaining + delta), duration: Math.max(1000, duration + delta) });
    }
  },

  pause: () => {
    const { endsAt } = get();
    if (endsAt === null) return;
    set({ endsAt: null, pausedRemaining: Math.max(0, endsAt - Date.now()) });
  },

  resume: () => {
    const { pausedRemaining } = get();
    if (pausedRemaining === null) return;
    set({ endsAt: Date.now() + pausedRemaining, pausedRemaining: null });
  },

  stop: () => set({ endsAt: null, pausedRemaining: null, duration: 0, label: '' }),
}));
