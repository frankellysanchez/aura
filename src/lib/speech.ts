import * as Speech from 'expo-speech';

// Tuned for therapeutic narration: a little slower than normal, slightly
// lower pitch than default so the voice reads as calm rather than chipper.
const DEFAULT_OPTIONS: Speech.SpeechOptions = {
  language: 'es-ES',
  rate: 0.88,
  pitch: 0.95,
};

let enabled = true;

/** Flip the global mute — called by the Settings toggle + mirrors the
 *  profile.voice_narration_enabled column. When false, `speak()` is a
 *  no-op. */
export function setNarrationEnabled(value: boolean) {
  enabled = value;
  if (!value) Speech.stop();
}

export function isNarrationEnabled() {
  return enabled;
}

/** Say something aloud. Cancels any in-flight utterance first so back-to-
 *  back step transitions never overlap. */
export function speak(text: string, options?: Speech.SpeechOptions) {
  if (!enabled) return;
  Speech.stop();
  Speech.speak(text, { ...DEFAULT_OPTIONS, ...options });
}

export function stopSpeaking() {
  Speech.stop();
}
