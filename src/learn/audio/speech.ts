import type { LearnLanguage } from '../i18n/types';
import { SPEECH_LOCALES } from '../i18n/types';

const NORMAL_RATE = 1;
const SLOW_RATE = 0.72;
export const SPEECH_ERROR_EVENT = 'learn-speech-error';

export interface SpeakOptions {
  enabled: boolean;
  slow: boolean;
  language?: LearnLanguage;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeech(): void {
  if (typeof window === 'undefined' || !isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

export function speak(text: string, options: SpeakOptions): void {
  if (!options.enabled || !text.trim()) return;
  if (typeof window === 'undefined') return;
  const language = options.language ?? 'en';
  if (!isSpeechSupported()) {
    window.dispatchEvent(new CustomEvent(SPEECH_ERROR_EVENT));
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = SPEECH_LOCALES[language];
  utterance.rate = options.slow ? SLOW_RATE : NORMAL_RATE;
  utterance.onerror = (event) => {
    if (event.error === 'canceled' || event.error === 'interrupted') return;
    window.dispatchEvent(new CustomEvent(SPEECH_ERROR_EVENT));
  };
  try {
    const synthesis = window.speechSynthesis;
    if (synthesis.speaking || synthesis.pending || synthesis.paused) {
      synthesis.cancel();
    }
    synthesis.resume();
    synthesis.speak(utterance);
  } catch {
    window.dispatchEvent(new CustomEvent(SPEECH_ERROR_EVENT));
  }
}
