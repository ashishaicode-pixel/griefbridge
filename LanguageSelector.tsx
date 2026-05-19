// A compact, scrollable language selector toolbar.
// Clicking a language chip immediately translates the letter into that language.

import { useState } from 'react';
import { Loader2, Languages } from 'lucide-react';
import { translateText } from '@/api/functions';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export interface Language {
  code: string;   // BCP-47 / ISO 639-1
  name: string;   // Display name in English
  native: string; // Display name in the native script
  flag: string;   // Emoji flag
}

export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English',    native: 'English',        flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi',      native: 'हिन्दी',          flag: '🇮🇳' },
  { code: 'bn', name: 'Bengali',    native: 'বাংলা',           flag: '🇧🇩' },
  { code: 'te', name: 'Telugu',     native: 'తెలుగు',          flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil',      native: 'தமிழ்',           flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi',    native: 'मराठी',           flag: '🇮🇳' },
  { code: 'gu', name: 'Gujarati',   native: 'ગુજરાતી',         flag: '🇮🇳' },
  { code: 'kn', name: 'Kannada',    native: 'ಕನ್ನಡ',           flag: '🇮🇳' },
  { code: 'ml', name: 'Malayalam',  native: 'മലയാളം',          flag: '🇮🇳' },
  { code: 'pa', name: 'Punjabi',    native: 'ਪੰਜਾਬੀ',          flag: '🇮🇳' },
  { code: 'ur', name: 'Urdu',       native: 'اردو',            flag: '🇵🇰' },
  { code: 'ar', name: 'Arabic',     native: 'العربية',         flag: '🇸🇦' },
  { code: 'zh', name: 'Chinese',    native: '中文',             flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese',   native: '日本語',           flag: '🇯🇵' },
  { code: 'ko', name: 'Korean',     native: '한국어',           flag: '🇰🇷' },
  { code: 'es', name: 'Spanish',    native: 'Español',         flag: '🇪🇸' },
  { code: 'fr', name: 'French',     native: 'Français',        flag: '🇫🇷' },
  { code: 'de', name: 'German',     native: 'Deutsch',         flag: '🇩🇪' },
  { code: 'pt', name: 'Portuguese', native: 'Português',       flag: '🇧🇷' },
  { code: 'ru', name: 'Russian',    native: 'Русский',         flag: '🇷🇺' },
  { code: 'tr', name: 'Turkish',    native: 'Türkçe',          flag: '🇹🇷' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'sw', name: 'Swahili',    native: 'Kiswahili',       flag: '🇰🇪' },
];

interface Props {
  originalLetter: string;            // The English letter to translate from
  onTranslated: (text: string) => void; // Callback with translated text
  onReset: () => void;               // Callback to restore original
}

export default function LanguageSelector({ originalLetter, onTranslated, onReset }: Props) {
  const [activeCode, setActiveCode] = useState<string>('en');
  const [translating, setTranslating] = useState<string | null>(null); // code being translated

  const selectLanguage = async (lang: Language) => {
    if (lang.code === activeCode) return; // already active

    // Switching back to English — just restore original
    if (lang.code === 'en') {
      setActiveCode('en');
      onReset();
      return;
    }

    setTranslating(lang.code);

    try {
      const translated = await translateText(originalLetter, lang.code);

      if (!translated.trim()) {
        throw new Error('No translation returned. Please try again.');
      }

      setActiveCode(lang.code);
      onTranslated(translated);
      toast.success(`Translated to ${lang.native}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : `Translation to ${lang.name} failed`);
    } finally {
      setTranslating(null);
    }
  };

  return (
    <div className="space-y-2">
      {/* Header row */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Languages className="h-3.5 w-3.5 shrink-0" />
        <span>Read your letter in another language</span>
      </div>

      {/* Scrollable chip row */}
      <div
        className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin"
        role="toolbar"
        aria-label="Language selector"
      >
        {LANGUAGES.map((lang) => {
          const isActive = activeCode === lang.code;
          const isLoading = translating === lang.code;

          return (
            <Button
              key={lang.code}
              type="button"
              variant="ghost"
              size="sm"
              disabled={!!translating}
              onClick={() => selectLanguage(lang)}
              aria-pressed={isActive}
              title={lang.name}
              className={[
                'h-8 shrink-0 gap-1.5 rounded-full border px-3 text-xs font-normal transition-colors',
                isActive
                  ? 'border-primary/50 bg-primary/8 text-primary font-medium'
                  : 'border-border text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground',
              ].join(' ')}
            >
              {isLoading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <span aria-hidden="true">{lang.flag}</span>
              )}
              <span>{lang.native}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
