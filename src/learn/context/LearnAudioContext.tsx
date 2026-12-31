import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { speak, SPEECH_ERROR_EVENT, stopSpeech } from '../audio/speech';
import { localizeUiParams } from '../i18n/digits';
import { translateAudio } from '../i18n/translate';
import type { LearnLanguage } from '../i18n/types';
import type { LearnSettings } from '../storage/types';

interface LearnAudioContextValue {
  soundEnabled: boolean;
  slowSpeech: boolean;
  speechError: boolean;
  toggleSound: () => void;
  toggleSlowSpeech: () => void;
  speakInstruction: (text: string, language?: LearnLanguage) => void;
  stopSpeaking: () => void;
  speakSuccess: () => void;
  speakTryAgain: () => void;
  speakCompletion: (subjectLabel: string, correct: number, total: number) => void;
  repeatLast: () => void;
}

const LearnAudioContext = createContext<LearnAudioContextValue | null>(null);

interface LearnAudioProviderProps {
  settings: LearnSettings;
  onSettingsChange: (settings: Partial<LearnSettings>) => void;
  children: ReactNode;
}

export function LearnAudioProvider({
  settings,
  onSettingsChange,
  children,
}: LearnAudioProviderProps) {
  const lastSpokenRef = useRef({ text: '', language: 'en' as LearnLanguage });
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const [speechError, setSpeechError] = useState(false);

  useEffect(() => {
    const handleSpeechError = () => setSpeechError(true);
    window.addEventListener(SPEECH_ERROR_EVENT, handleSpeechError);
    return () => window.removeEventListener(SPEECH_ERROR_EVENT, handleSpeechError);
  }, []);

  useEffect(() => {
    document.body.dataset.highContrast = settings.highContrast ? 'true' : 'false';
    return () => {
      delete document.body.dataset.highContrast;
    };
  }, [settings.highContrast]);

  useEffect(() => () => stopSpeech(), []);

  const speakText = useCallback(
    (text: string, requestedLanguage?: LearnLanguage) => {
      const currentSettings = settingsRef.current;
      const spokenLanguage = requestedLanguage ?? currentSettings.language;
      lastSpokenRef.current = { text, language: spokenLanguage };
      setSpeechError(false);
      speak(text, {
        enabled: currentSettings.soundEnabled,
        slow: currentSettings.slowSpeech,
        language: spokenLanguage,
      });
    },
    [],
  );

  const language = settings.language;
  const value = useMemo<LearnAudioContextValue>(
    () => ({
      soundEnabled: settings.soundEnabled,
      slowSpeech: settings.slowSpeech,
      speechError,
      toggleSound: () => {
        const nextEnabled = !settings.soundEnabled;
        if (!nextEnabled) stopSpeech();
        onSettingsChange({ soundEnabled: nextEnabled });
      },
      toggleSlowSpeech: () => onSettingsChange({ slowSpeech: !settings.slowSpeech }),
      speakInstruction: speakText,
      stopSpeaking: stopSpeech,
      speakSuccess: () => speakText(translateAudio(language, 'success')),
      speakTryAgain: () => speakText(translateAudio(language, 'tryAgain')),
      speakCompletion: (subjectLabel, correct, total) =>
        speakText(
          translateAudio(
            language,
            'completion',
            localizeUiParams(language, { subject: subjectLabel, correct, total }),
          ),
        ),
      repeatLast: () => {
        if (!lastSpokenRef.current.text) return;
        speakText(lastSpokenRef.current.text, lastSpokenRef.current.language);
      },
    }),
    [language, onSettingsChange, settings.highContrast, settings.soundEnabled, settings.slowSpeech, speakText, speechError],
  );

  return <LearnAudioContext.Provider value={value}>{children}</LearnAudioContext.Provider>;
}

export function useLearnAudio(): LearnAudioContextValue {
  const context = useContext(LearnAudioContext);
  if (!context) {
    throw new Error('useLearnAudio must be used within LearnAudioProvider');
  }
  return context;
}
