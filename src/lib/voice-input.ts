import { useCallback, useState } from 'react';

/**
 * Dictation hook for the chat composer. Wraps expo-speech-recognition but
 * lazy-requires the module so the whole app doesn't crash when loaded in
 * Expo Go (where the native binding doesn't exist).
 *
 * Consumers should check `available` before showing UI that depends on
 * the mic. When unavailable, every action becomes a noop and `error` is
 * set to 'not_available'.
 */

export type VoiceState = {
  listening: boolean;
  transcript: string;
  error: string | null;
  available: boolean;
  start: () => Promise<void>;
  stop: () => void;
  cancel: () => void;
};

// Lazy-require so Metro doesn't eagerly evaluate the native binding. If
// this throws (Expo Go / module missing) we fall back to a stub hook so
// the chat screen still mounts.
type RecModule = typeof import('expo-speech-recognition');
let recModule: RecModule | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  recModule = require('expo-speech-recognition');
} catch {
  recModule = null;
}

export const voiceInputAvailable = recModule !== null;

function useVoiceInputReal(): VoiceState {
  const mod = recModule as RecModule;
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  mod.useSpeechRecognitionEvent('start', () => setListening(true));
  mod.useSpeechRecognitionEvent('end', () => setListening(false));
  mod.useSpeechRecognitionEvent('result', (event) => {
    const text = event.results?.[0]?.transcript ?? '';
    if (text) setTranscript(text);
  });
  mod.useSpeechRecognitionEvent('error', (event) => {
    setError(event.error);
    setListening(false);
  });

  const start = useCallback(async () => {
    setError(null);
    setTranscript('');
    const perm = await mod.ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!perm.granted) {
      setError('permission_denied');
      return;
    }
    mod.ExpoSpeechRecognitionModule.start({
      lang: 'es-ES',
      interimResults: true,
      continuous: false,
      maxAlternatives: 1,
      requiresOnDeviceRecognition: false,
    });
  }, [mod]);

  const stop = useCallback(() => {
    mod.ExpoSpeechRecognitionModule.stop();
  }, [mod]);

  const cancel = useCallback(() => {
    mod.ExpoSpeechRecognitionModule.abort();
    setTranscript('');
    setListening(false);
  }, [mod]);

  return { listening, transcript, error, available: true, start, stop, cancel };
}

function useVoiceInputStub(): VoiceState {
  // Keep the same shape as the real hook so callers don't need to branch.
  return {
    listening: false,
    transcript: '',
    error: 'not_available',
    available: false,
    start: async () => {},
    stop: () => {},
    cancel: () => {},
  };
}

// Pick the implementation once at load time. React still sees a stable
// hook identity per render so rules-of-hooks stays happy.
export const useVoiceInput = voiceInputAvailable
  ? useVoiceInputReal
  : useVoiceInputStub;
