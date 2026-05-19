// Mood API — wraps the api-db Edge Function for mood_entries table
// userId is derived server-side from the X-GB-Token JWT; not passed in body.

import { callFn } from './client';
import type { MoodEntry } from '@/types/types';

interface DbListResult { data: MoodEntry[] }
interface DbUpsertResult { data: { id: string; date: string; mood_value: number } }

export async function listMoodEntries(
  token: string,
  fromDate: string
): Promise<MoodEntry[]> {
  const res = await callFn<DbListResult>(
    'api-db',
    { action: 'mood:list', fromDate },
    token
  );
  return Array.isArray(res.data) ? res.data : [];
}

export async function upsertMoodEntry(
  token: string,
  date: string,
  mood_value: number
): Promise<{ id: string; date: string; mood_value: number }> {
  const res = await callFn<DbUpsertResult>(
    'api-db',
    { action: 'mood:upsert', date, mood_value },
    token
  );
  return res.data;
}
