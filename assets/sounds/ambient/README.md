# Ambient sound loops

Drop 4 MP3 files here named exactly:

- `rain.mp3`
- `waves.mp3`
- `forest.mp3`
- `night.mp3`

Each should be a **seamless 30-60 second loop** at 128 kbps mono so the
bundle stays under 4 MB. CC0-licensed sources:

- <https://pixabay.com/sound-effects/> (filter by "loop", attribution-free)
- <https://freesound.org/> (check CC0 licence)

Once the files exist, uncomment the `require(...)` lines in
`src/data/ambient.ts` and the player will pick them up automatically.
No native rebuild needed.
