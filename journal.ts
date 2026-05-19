// Journal API — wraps the api-db Edge Function for journal_entries table
// userId is derived server-side from the X-GB-Token JWT; not passed in body.

import { callFn } from './client';
import type { JournalEntry, EmotionTag } from '@/types/types';

interface DbListResult { data: JournalEntry[] }
interface DbCreateResult { data: { id: string; created_at: string } }

export async function listJournalEntries(token: string): Promise<JournalEntry[]> {
  const res = await callFn<DbListResult>('api-db', { action: 'journal:list' }, token);
  return Array.isArray(res.data) ? res.data : [];
}

export async function createJournalEntry(
  token: string,
  content: string,
  emotion_tag: EmotionTag,
  session_summary?: string | null
): Promise<{ id: string; created_at: string }> {
  const res = await callFn<DbCreateResult>(
    'api-db',
    { action: 'journal:create', content, emotion_tag, session_summary: session_summary ?? null },
    token
  );
  return res.data;
}
