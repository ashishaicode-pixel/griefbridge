// AI function helpers — wraps AI Edge Functions with typed interfaces
// No Supabase SDK; uses raw fetch via callFn/callFnStream/callFnForm

import { callFn, callFnStream, callFnForm } from './client';
import type { CopingCard, ChatMessage, EmotionTag } from '@/types/types';

// ── Emotion analysis ─────────────────────────────────────────────────────────

export async function analyzeEmotion(content: string, token?: string | null): Promise<EmotionTag> {
  try {
    const res = await callFn<{ emotion: EmotionTag }>('analyze-emotion', { content }, token);
    return res.emotion ?? 'Peace';
  } catch {
    return 'Peace';
  }
}

// ── Letter generation ────────────────────────────────────────────────────────

export interface GenerateLetterResult {
  letter: string;
  photoValid?: boolean;
  photoReason?: string;
}

export async function generateLetter(
  memory: string,
  photoBase64?: string | null,
  photoMimeType?: string | null,
  token?: string | null
): Promise<GenerateLetterResult> {
  return callFn<GenerateLetterResult>(
    'generate-letter',
    { memory, photoBase64: photoBase64 ?? null, photoMimeType: photoMimeType ?? null },
    token
  );
}

// ── Reflection generation ────────────────────────────────────────────────────

export async function generateReflection(
  formData: { name: string; threeWords: string; saying: string; challenge: string },
  token?: string | null
): Promise<string> {
  const res = await callFn<{ reflection: string }>('generate-reflection', formData, token);
  return res.reflection;
}

// ── Coping cards ─────────────────────────────────────────────────────────────

export async function generateCopingCards(
  conversationSummary: string,
  token?: string | null
): Promise<CopingCard[]> {
  const res = await callFn<{ cards: CopingCard[] }>(
    'generate-coping-cards',
    { conversationSummary },
    token
  );
  return res.cards ?? [];
}

// ── Chat companion (streaming) ────────────────────────────────────────────────

export async function chatCompanionStream(
  messages: ChatMessage[],
  token?: string | null
): Promise<Response> {
  return callFnStream('chat-companion', { messages }, token);
}

// ── Speech-to-text ────────────────────────────────────────────────────────────

export async function transcribeAudio(
  audioBlob: Blob,
  token?: string | null
): Promise<string> {
  const formData = new FormData();
  formData.append('file', audioBlob, 'recording.webm');
  const res = await callFnForm('speech-to-text', formData, token) as { text?: string };
  return res.text ?? '';
}

// ── Translation ───────────────────────────────────────────────────────────────

export async function translateText(
  text: string,
  targetLang: string,
  sourceLang?: string,
  token?: string | null
): Promise<string> {
  const res = await callFn<{ data: { translations: { translatedText: string }[] } }>(
    'google-text-translation',
    { q: text, target: targetLang, source: sourceLang ?? undefined, format: 'text' },
    token
  );
  return res.data?.translations?.[0]?.translatedText ?? text;
}
