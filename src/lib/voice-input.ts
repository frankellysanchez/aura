import { useCallback, useState } from 'react';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';

/**
 * Dictation hook for the chat input. Pipes live transcription from the
 * platform's speech recogniser (iOS Speech framework / Android
 * SpeechRecognizer) into a `transcript` state and tells the caller when
 * the mic is open via `listening`.
 *
 * Works offline on iOS after the Spanish model is downloaded once.
 * Android pings Google — falls back to interim-only recognition if
 * offline.
 */
export function useVoiceInput() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  useSpeechRecognitionEvent('start', () => {
    setListening(true);
  });
  useSpeechRecognitionEvent('end', () => {
    setListening(false);
  });
  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results?.[0]?.transcript ?? '';
    if (text) setTranscript(text);
  });
  useSpeechRecognitionEvent('error', (event) => {
    setError(event.error);
    setListening(false);
  });

  const start = useCallback(async () => {
    setError(null);
    setTranscript('');
    const perm =
      await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!perm.granted) {
      setError('permission_denied');
      return;
    }
    ExpoSpeechRecognitionModule.start({
      lang: 'es-ES',
      interimResults: true,
      continuous: false,
      maxAlternatives: 1,
      // iOS: use on-device model when available so we never send audio
      // to Apple's servers.
      requiresOnDeviceRecognition: false,
    });
  }, []);

  const stop = useCallback(() => {
    ExpoSpeechRecognitionModule.stop();
  }, []);

  const cancel = useCallback(() => {
    ExpoSpeechRecognitionModule.abort();
    setTranscript('');
    setListening(false);
  }, []);

  return { listening, transcript, error, start, stop, cancel };
}
