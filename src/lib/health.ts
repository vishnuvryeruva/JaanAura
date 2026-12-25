import { Platform } from 'react-native';

import { todayKey } from './dates';
import type { WorkoutSession } from './types';
import { useFitnessStore } from '@/store/useFitnessStore';

export interface WatchSnapshot {
  source: 'apple_health' | 'health_connect';
  syncedAt: string;
  steps?: number;
  activeCalories?: number;
  exerciseMinutes?: number;
  standHours?: number;
  restingHeartRate?: number;
  sleepHours?: number;
}

export interface HealthSyncResult {
  ok: boolean;
  message: string;
  snapshot?: WatchSnapshot;
}

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function sleepWindowStart(): Date {
  const d = new Date();
  d.setHours(d.getHours() - 18);
  return d;
}

/**
 * Connects to Apple Health (iOS / Apple Watch) or Google Health Connect
 * (Android / Galaxy Watch & Wear OS) and syncs today's metrics.
 * Safely degrades in Expo Go and Web without crashing.
 */
export async function connectAndSyncWatch(): Promise<HealthSyncResult> {
  if (Platform.OS === 'ios') return syncAppleHealth();
  if (Platform.OS === 'android') return syncHealthConnect();
  return { ok: false, message: 'Watch sync is only available on iPhone and Android.' };
}

async function syncAppleHealth(): Promise<HealthSyncResult> {
  let hk: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    hk = require('@kingstinct/react-native-healthkit');
    hk = hk.default ?? hk;
  } catch {
    return {
      ok: false,
      message: 'Apple Health requires an iOS development or App Store build (not available in Expo Go).',
    };
  }

  try {
    const available = await hk.isHealthDataAvailable?.();
    if (available === false) {
      return { ok: false, message: 'Apple Health is not available on this device.' };
    }

    const readTypes = [
      'HKQuantityTypeIdentifierStepCount',
      'HKQuantityTypeIdentifierActiveEnergyBurned',
      'HKQuantityTypeIdentifierAppleExerciseTime',
      'HKQuantityTypeIdentifierAppleStandTime',
      'HKQuantityTypeIdentifierRestingHeartRate',
      'HKCategoryTypeIdentifierSleepAnalysis',
    ];
    const writeTypes = ['HKWorkoutTypeIdentifier'];

    await hk.requestAuthorization(readTypes, writeTypes);

    const from = startOfToday();
    const now = new Date();
    const filter = { date: { startDate: from, endDate: now } };

    const safeSum = async (id: string): Promise<number | undefined> => {
      try {
        const res = await hk.queryStatisticsForQuantity?.(id, ['cumulativeSum'], { filter });
        const val = res?.sumQuantity?.quantity;
        return typeof val === 'number' ? Math.round(val) : undefined;
      } catch {
        return undefined;
      }
    };

    const steps = await safeSum('HKQuantityTypeIdentifierStepCount');
    const activeCalories = await safeSum('HKQuantityTypeIdentifierActiveEnergyBurned');
    const exerciseMinutes = await safeSum('HKQuantityTypeIdentifierAppleExerciseTime');
    const standMinutes = await safeSum('HKQuantityTypeIdentifierAppleStandTime');
    const standHours = standMinutes !== undefined ? Math.round((standMinutes / 60) * 10) / 10 : undefined;

    let restingHeartRate: number | undefined;
    try {
      const hr = await hk.getMostRecentQuantitySample?.('HKQuantityTypeIdentifierRestingHeartRate');
      if (typeof hr?.quantity === 'number') restingHeartRate = Math.round(hr.quantity);
    } catch {
      // Optional metric
    }

    let sleepHours: number | undefined;
    try {
      const samples = await hk.queryCategorySamples?.('HKCategoryTypeIdentifierSleepAnalysis', {
        filter: { date: { startDate: sleepWindowStart(), endDate: now } },
      });
      if (Array.isArray(samples) && samples.length > 0) {
        const totalMs = samples.reduce((sum: number, s: { startDate?: string; endDate?: string }) => {
          const a = s.startDate ? new Date(s.startDate).getTime() : 0;
          const b = s.endDate ? new Date(s.endDate).getTime() : 0;
          return sum + Math.max(0, b - a);
        }, 0);
        if (totalMs > 0) sleepHours = Math.round((totalMs / 3_600_000) * 10) / 10;
      }
    } catch {
      // Optional metric
    }

    const snapshot: WatchSnapshot = {
      source: 'apple_health',
      syncedAt: now.toISOString(),
      steps,
      activeCalories,
      exerciseMinutes,
      standHours,
      restingHeartRate,
      sleepHours,
    };

    applySnapshotToStore(snapshot);
    return { ok: true, message: 'Synced with Apple Health (Apple Watch)', snapshot };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : 'Could not connect to Apple Health.',
    };
  }
}

async function syncHealthConnect(): Promise<HealthSyncResult> {
  let hc: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    hc = require('react-native-health-connect');
  } catch {
    return {
      ok: false,
      message: 'Google Health Connect requires an Android development or Play Store build (not available in Expo Go).',
    };
  }

  try {
    const initialized = await hc.initialize?.();
    if (!initialized) {
      return { ok: false, message: 'Install or enable Google Health Connect on this phone first.' };
    }

    await hc.requestPermission([
      { accessType: 'read', recordType: 'Steps' },
      { accessType: 'read', recordType: 'ActiveCaloriesBurned' },
      { accessType: 'read', recordType: 'ExerciseSession' },
      { accessType: 'write', recordType: 'ExerciseSession' },
      { accessType: 'read', recordType: 'RestingHeartRate' },
      { accessType: 'read', recordType: 'SleepSession' },
    ]);

    const from = startOfToday().toISOString();
    const now = new Date().toISOString();
    const timeRangeFilter = { operator: 'between', startTime: from, endTime: now };

    let steps: number | undefined;
    try {
      const res = await hc.readRecords('Steps', { timeRangeFilter });
      const total = (res?.records ?? []).reduce((s: number, r: { count?: number }) => s + (r.count ?? 0), 0);
      if (total > 0) steps = Math.round(total);
    } catch {
      // Optional
    }

    let activeCalories: number | undefined;
    try {
      const res = await hc.readRecords('ActiveCaloriesBurned', { timeRangeFilter });
      const total = (res?.records ?? []).reduce(
        (s: number, r: { energy?: { inKilocalories?: number } }) => s + (r.energy?.inKilocalories ?? 0),
        0,
      );
      if (total > 0) activeCalories = Math.round(total);
    } catch {
      // Optional
    }

    let exerciseMinutes: number | undefined;
    try {
      const res = await hc.readRecords('ExerciseSession', { timeRangeFilter });
      const totalMs = (res?.records ?? []).reduce((s: number, r: { startTime?: string; endTime?: string }) => {
        const a = r.startTime ? new Date(r.startTime).getTime() : 0;
        const b = r.endTime ? new Date(r.endTime).getTime() : 0;
        return s + Math.max(0, b - a);
      }, 0);
      if (totalMs > 0) exerciseMinutes = Math.round(totalMs / 60_000);
    } catch {
      // Optional
    }

    let restingHeartRate: number | undefined;
    try {
      const res = await hc.readRecords('RestingHeartRate', { timeRangeFilter });
      const last = res?.records?.at(-1);
      if (typeof last?.beatsPerMinute === 'number') restingHeartRate = Math.round(last.beatsPerMinute);
    } catch {
      // Optional
    }

    let sleepHours: number | undefined;
    try {
      const res = await hc.readRecords('SleepSession', {
        timeRangeFilter: { operator: 'between', startTime: sleepWindowStart().toISOString(), endTime: now },
      });
      const totalMs = (res?.records ?? []).reduce((s: number, r: { startTime?: string; endTime?: string }) => {
        const a = r.startTime ? new Date(r.startTime).getTime() : 0;
        const b = r.endTime ? new Date(r.endTime).getTime() : 0;
        return s + Math.max(0, b - a);
      }, 0);
      if (totalMs > 0) sleepHours = Math.round((totalMs / 3_600_000) * 10) / 10;
    } catch {
      // Optional
    }

    const snapshot: WatchSnapshot = {
      source: 'health_connect',
      syncedAt: now,
      steps,
      activeCalories,
      exerciseMinutes,
      restingHeartRate,
      sleepHours,
    };

    applySnapshotToStore(snapshot);
    return { ok: true, message: 'Synced with Google Health Connect (Galaxy Watch / Wear OS)', snapshot };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : 'Could not connect to Google Health Connect.',
    };
  }
}

function applySnapshotToStore(snapshot: WatchSnapshot) {
  const store = useFitnessStore.getState();
  const today = todayKey();
  if (snapshot.steps !== undefined) {
    store.setSteps(today, snapshot.steps);
  }
}

/**
 * Best-effort write of a finished strength workout back to Apple Health or
 * Google Health Connect so it counts toward Watch rings / Samsung Health.
 */
export async function exportWorkoutToWatch(session: WorkoutSession): Promise<void> {
  if (!session.finishedAt) return;
  const start = new Date(session.startedAt);
  const end = new Date(session.finishedAt);
  if (end.getTime() <= start.getTime()) return;

  if (Platform.OS === 'ios') {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const mod = require('@kingstinct/react-native-healthkit');
      const hk = mod.default ?? mod;
      // 50 = HKWorkoutActivityTypeTraditionalStrengthTraining
      await hk.saveWorkoutSample?.(50, [], start, { end });
    } catch {
      // Non-blocking
    }
  } else if (Platform.OS === 'android') {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const hc = require('react-native-health-connect');
      await hc.insertRecords?.([
        {
          recordType: 'ExerciseSession',
          startTime: start.toISOString(),
          endTime: end.toISOString(),
          // 70 = STRENGTH_TRAINING in Health Connect
          exerciseType: 70,
          title: 'JaanAura Strength Workout',
        },
      ]);
    } catch {
      // Non-blocking
    }
  }
}
