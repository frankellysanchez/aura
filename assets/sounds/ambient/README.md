# Ambient sound loops

Drop 7 MP3 files here, named exactly:

**Free** (visible to everyone):
- `rain.mp3`       🌧 Lluvia
- `waves.mp3`      🌊 Olas
- `forest.mp3`     🌲 Bosque
- `night.mp3`      🌙 Noche

**Plus only** (free users see them with a lock):
- `fireplace.mp3`  🔥 Chimenea
- `cafe.mp3`       ☕ Café
- `crickets.mp3`   🦗 Grillos

## Specs

- **Seamless loop**, 30–60 s long. The player loops with `isLooping=true`, so any audible click at the splice point will repeat forever.
- **128 kbps mono MP3** keeps the bundle under ~4 MB total.
- Normalize to ~ -16 LUFS so all tracks feel like the same volume.

## CC0 / royalty-free sources

- <https://pixabay.com/sound-effects/> — filter by "loop", attribution-free, safe for app stores.
- <https://freesound.org/> — check the licence on each sample (CC0 only; CC-BY needs attribution in the app).
- <https://mixkit.co/free-sound-effects/> — Mixkit Free License, attribution-free.

Avoid YouTube rips and any source without an explicit licence — Apple and Google reject apps with unverifiable audio.

## Activate them

Once a file is in this folder, edit `src/data/ambient.ts` and uncomment the corresponding `// asset: require(...)` line. The picker shows only tracks where `asset !== undefined`, so you can land them one at a time. No native rebuild needed.
