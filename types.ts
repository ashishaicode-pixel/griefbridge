// ── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  username: string;
  anon?: boolean;
}

// ── Journal ───────────────────────────────────────────────────────────────────

export type EmotionTag = 'Sadness' | 'Longing' | 'Anger' | 'Peace' | 'Gratitude';

export interface JournalEntry {
  id: string;
  user_id: string;
  content: string;
  emotion_tag: EmotionTag | null;
  session_summary: string | null;
  created_at: string;
}

export interface MoodEntry {
  id: string;
  user_id: string;
  date: string;
  mood_value: number;
  created_at: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface CopingCard {
  title: string;
  suggestion: string;
}

export interface ReflectionForm {
  name: string;
  threeWords: string;
  saying: string;
  challenge: string;
}
