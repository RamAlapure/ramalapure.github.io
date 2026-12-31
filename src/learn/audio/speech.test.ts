import { afterEach, describe, expect, it, vi } from 'vitest';
import { speak, SPEECH_ERROR_EVENT, stopSpeech } from './speech';

class MockSpeechSynthesisUtterance {
  lang = '';
  rate = 1;
  onerror: ((event: SpeechSynthesisErrorEvent) => void) | null = null;

  constructor(readonly text: string) {}
}

describe('speech playback', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('cancels any current or queued speech when stopped', () => {
    const speechSynthesis = { cancel: vi.fn() };
    vi.stubGlobal('window', { speechSynthesis });

    stopSpeech();

    expect(speechSynthesis.cancel).toHaveBeenCalledOnce();
  });

  it('reports when browser speech synthesis is unavailable', () => {
    const dispatchEvent = vi.fn();
    vi.stubGlobal('window', { dispatchEvent });

    speak('मांजर दूध पिते.', { enabled: true, slow: false, language: 'mr' });

    expect(dispatchEvent).toHaveBeenCalledWith(expect.objectContaining({ type: SPEECH_ERROR_EVENT }));
  });

  it('uses the requested language and reports voice playback errors', () => {
    let spoken: SpeechSynthesisUtterance | undefined;
    const dispatchEvent = vi.fn();
    const speechSynthesis = {
      cancel: vi.fn(),
      resume: vi.fn(),
      speak: vi.fn((utterance: SpeechSynthesisUtterance) => {
        spoken = utterance;
      }),
    };
    vi.stubGlobal('window', { dispatchEvent, speechSynthesis });
    vi.stubGlobal('SpeechSynthesisUtterance', MockSpeechSynthesisUtterance);

    speak('मांजर दूध पिते.', { enabled: true, slow: true, language: 'mr' });

    expect(spoken?.lang).toBe('mr-IN');
    expect(spoken?.rate).toBe(0.72);
    spoken?.onerror?.({ error: 'voice-unavailable' } as SpeechSynthesisErrorEvent);
    expect(dispatchEvent).toHaveBeenCalledWith(expect.objectContaining({ type: SPEECH_ERROR_EVENT }));
  });

  it('does not report intentional speech cancellation as a playback error', () => {
    let spoken: SpeechSynthesisUtterance | undefined;
    const dispatchEvent = vi.fn();
    vi.stubGlobal('window', {
      dispatchEvent,
      speechSynthesis: {
        cancel: vi.fn(),
        resume: vi.fn(),
        speak: (utterance: SpeechSynthesisUtterance) => {
          spoken = utterance;
        },
      },
    });
    vi.stubGlobal('SpeechSynthesisUtterance', MockSpeechSynthesisUtterance);

    speak('test', { enabled: true, slow: false });
    spoken?.onerror?.({ error: 'canceled' } as SpeechSynthesisErrorEvent);

    expect(dispatchEvent).not.toHaveBeenCalled();
  });

  it('clears a paused speech queue before speaking again', () => {
    const speechSynthesis = {
      speaking: true,
      pending: true,
      paused: true,
      cancel: vi.fn(),
      resume: vi.fn(),
      speak: vi.fn(),
    };
    vi.stubGlobal('window', { dispatchEvent: vi.fn(), speechSynthesis });
    vi.stubGlobal('SpeechSynthesisUtterance', MockSpeechSynthesisUtterance);

    speak('Repeat this sentence.', { enabled: true, slow: false });

    expect(speechSynthesis.cancel).toHaveBeenCalledOnce();
    expect(speechSynthesis.resume).toHaveBeenCalledOnce();
    expect(speechSynthesis.speak).toHaveBeenCalledOnce();
  });
});
