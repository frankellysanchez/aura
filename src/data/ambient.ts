/**
 * Ambient sound loops catalog. Each track is loaded via require() so the
 * bundler includes it. When you drop the MP3 files in
 * assets/sounds/ambient/ uncomment the `asset` line of the corresponding
 * track and it will appear in the in-app selector. No native rebuild
 * needed.
 */

export type AmbientTrack = {
  slug: string;
  label: string;
  emoji: string;
  /** `undefined` → track still disabled, user won't see it in the picker. */
  asset?: number;
};

export const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    slug: 'rain',
    label: 'Lluvia',
    emoji: '🌧',
    // asset: require('../../assets/sounds/ambient/rain.mp3'),
  },
  {
    slug: 'waves',
    label: 'Olas',
    emoji: '🌊',
    // asset: require('../../assets/sounds/ambient/waves.mp3'),
  },
  {
    slug: 'forest',
    label: 'Bosque',
    emoji: '🌲',
    // asset: require('../../assets/sounds/ambient/forest.mp3'),
  },
  {
    slug: 'night',
    label: 'Noche',
    emoji: '🌙',
    // asset: require('../../assets/sounds/ambient/night.mp3'),
  },
];

export const ENABLED_AMBIENT_TRACKS = AMBIENT_TRACKS.filter(
  (t) => t.asset !== undefined
);
