import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

import { AMBIENT_TRACKS } from '@/src/data/ambient';

/**
 * Tiny global ambient audio controller. Holds a single looping player
 * and swaps the source when the user picks a different track. A hook
 * would be nicer, but this is a cross-screen concern (you might start
 * the loop on Body Scan and leave it playing during the next screen) so
 * a module singleton is the right shape.
 */

let current: AudioPlayer | null = null;
let currentSlug: string | null = null;
let volume = 0.6;

export function getCurrentAmbientSlug(): string | null {
  return currentSlug;
}

export function playAmbient(slug: string): void {
  const track = AMBIENT_TRACKS.find((t) => t.slug === slug);
  if (!track?.asset) return;
  stopAmbient();
  current = createAudioPlayer(track.asset);
  current.loop = true;
  current.volume = volume;
  current.play();
  currentSlug = slug;
}

export function stopAmbient(): void {
  if (current) {
    try {
      current.pause();
      current.remove();
    } catch {
      // ignore — player may already be released
    }
    current = null;
  }
  currentSlug = null;
}

export function setAmbientVolume(v: number): void {
  volume = Math.max(0, Math.min(1, v));
  if (current) current.volume = volume;
}
