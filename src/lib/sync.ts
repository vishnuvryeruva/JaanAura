import { DEFAULT_SETTINGS, useFitnessStore } from '@/store/useFitnessStore';
import { supabase } from './supabase';

export interface SyncResult {
  ok: boolean;
  message: string;
  updatedAt?: string;
}

function pickSyncable() {
  const s = useFitnessStore.getState();
  return {
    hasOnboarded: s.hasOnboarded,
    profile: s.profile,
    settings: s.settings,
    weights: s.weights,
    foodLog: s.foodLog,
    customFoods: s.customFoods,
    habits: s.habits,
    history: s.history,
    swaps: s.swaps,
    checkIns: s.checkIns,
    programId: s.programId,
    customPlan: s.customPlan,
    readiness: s.readiness,
    measurements: s.measurements,
    periodStarts: s.periodStarts,
    coachMemory: s.coachMemory,
  };
}

/** Uploads the current local store to Supabase for the signed-in user. */
export async function pushSnapshot(): Promise<SyncResult> {
  if (!supabase) return { ok: false, message: 'Cloud sync is not configured yet.' };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, message: 'Sign in first to back up your data.' };

  const updatedAt = new Date().toISOString();
  const { error } = await supabase.from('user_snapshots').upsert(
    { user_id: auth.user.id, data: pickSyncable(), updated_at: updatedAt },
    { onConflict: 'user_id' },
  );
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: 'Backed up to the cloud', updatedAt };
}

/** Downloads the user's cloud snapshot and replaces local state if one exists. */
export async function pullSnapshot(): Promise<SyncResult> {
  if (!supabase) return { ok: false, message: 'Cloud sync is not configured yet.' };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, message: 'Sign in first to restore your data.' };

  const { data, error } = await supabase
    .from('user_snapshots')
    .select('data, updated_at')
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (error) return { ok: false, message: error.message };
  if (!data?.data) return { ok: true, message: 'No cloud backup found yet — ready to back up.' };

  const snapshot = data.data as Record<string, unknown>;
  useFitnessStore.setState((current) => ({
    ...current,
    ...snapshot,
    settings: { ...DEFAULT_SETTINGS, ...((snapshot.settings as Record<string, unknown>) ?? {}) },
  }));
  return { ok: true, message: 'Restored from cloud backup', updatedAt: data.updated_at };
}
