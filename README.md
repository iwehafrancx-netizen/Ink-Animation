# Ink Animation: cartoon explainer Shorts (Claude Code + Three.js + Remotion)

This makes vertical (9:16) YouTube Shorts in the "flat cartoon characters in 3D worlds" style:
- big round-headed ink-outlined characters
- slow camera push-ins
- word-by-word captions
- a deadpan voiceover telling a strange-but-true story

Everything is code, so a new episode means writing a script and a list of shots, not drawing by hand.

**Sample episode:** *The Great Emu War* (1932), about 49 seconds → `out/emu-war.mp4` after rendering.

## How it works

| Piece | What it does | Where |
|---|---|---|
| Script | The words of the episode, one line per sentence or beat | `src/episodes/<name>/script.json` |
| Voice | Reads the script aloud (free, offline Kokoro voice) and records when each word is spoken | `tools/make_voice.py` → `public/<name>/voice.wav` + `timings.json` |
| Characters | 2D cartoon people and emus drawn by code: expressions, poses, walking, talking, blinking | `src/engine/draw/` |
| Worlds | 3D sets built with Three.js: a farm field (day/sunset) and an office | `src/engine/sets/` |
| Shots | Each shot = a 3D scene + a camera move, starting on a chosen word of the voiceover | `src/episodes/<name>/Episode.tsx` |
| Captions | 1–3 words at a time, white with a thick black outline, numbers in yellow | `src/engine/Captions.tsx` |
| Video | Remotion turns it all into an MP4 | `npm run render` |

## One-time setup

1. Install **Node.js 20+** and **Python 3.10+** (plus `ffmpeg`).
2. In this folder run:
   ```bash
   npm install
   pip install kokoro-onnx soundfile numpy
   pip install --no-deps num2words
   ```
3. Download the two voice files into `tools/voices/` (about 350 MB; they're too big for git):
   - https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
   - https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin

## Making a video

```bash
npm run voice -- emu-war         # 1. make the voiceover + word timings
npm run studio                   # 2. (optional) live preview in your browser, scrub the timeline
node tools/preview.mjs EmuWar 60,300,900   # 2b. quick contact sheet of chosen frames
npm run render -- EmuWar out/emu-war.mp4   # 3. render the final MP4 (1080x1920, 30fps)
```

## Making a NEW episode

1. Copy `src/episodes/emu-war/` to a new folder, e.g. `src/episodes/my-topic/`.
2. Edit `script.json`. Each line has:
   - `id`: a short name
   - `text`: what the captions show
   - `say`: optional; how to pronounce it (write numbers as words, e.g. "nineteen thirty-two")
   - `pause`: seconds of silence after the line (comedic timing!)
3. Run `npm run voice -- my-topic`.
4. Edit the `SHOTS` list in `Episode.tsx`. Each shot has:
   - `at`: which line or word it starts on (`'jam'`, or `'jam@5'` = word #5 of line "jam")
   - `cam`: camera keyframes (`pos` = where the camera is, `look` = what it looks at)
   - `scene`: the set (`<Field>`, `<Office>`) plus characters (`<Person>`, `<Emu>`)
5. Register the episode in `src/Root.tsx`, then render.

**Voice choices:** set `"voice"` in script.json. Good narrators: `am_michael` (default), `am_adam`, `bm_george` (British), `am_onyx`.

## Character cheat-sheet

```tsx
<Person
  look={{skin: '#c68d5e', hair: 'short', hairColor: '#1d1a16', hat: 'slouch', outfit: 'army'}}
  position={[x, 0, z]}
  state={(f) => ({eyes: 'lidded', brows: 0.8, mouth: 'smirk', pose: 'salute', held: 'gun'})}
/>
```
- **eyes:** `dot` `lidded` (deadpan) `happy` `wide` (shocked) `closed` `squint`
- **mouth:** `flat` `smile` `grin` `open` `o` `frown` `smirk` `wavy` (nervous) `teeth`
- **brows:** -1 (worried) … 0 … +1 (angry). This is the main acting tool.
- **pose:** `down` `hips` `salute` `wave` `point` `head` (hands on head) `hold` `think` `shrug` `fist`, or exact hand positions `{l:[x,y], r:[x,y]}`
- **extras:** `walk` (cycle phase), `talking` (mouth flaps), `held: 'gun' | 'paper' | 'pitchfork'`, `bounce`, `look` (pupils left/right)
- **outfits:** `office` `army` `officer` `farmer` `tee`. **Hats:** `none` `slouch` `peaked` `straw`.

Emus: `<Emu state={{eye: 'smug', peck: 0..1, run: phase, chew: true, hat: 'peaked'}} />`

## Style rules learned from studying the reference format
- A new shot every **1.5–3 s**; soft **6-frame dissolves** between most shots, and hard cuts for punchlines.
- The camera **never stands still**: slow push-ins.
- Keep **faces in the top half** of the frame. Captions sit at about 61% height, below the faces.
- **Captions:** 1–3 words, huge, white with a black outline, timed to the voice.
- **Writing:** a hook in the first 2 seconds, deadpan facts, one absurd visual gag, a short punchline ending.
- Show insert shots of **papers, signs and labels** with handwritten text to land numbers.

## Ideas for improving it
- Add background music and sound effects (YouTube Audio Library is free) with `<Audio>`.
- Record your own voice and line up the timings.
- Add more sets (prison, lab, castle, street) and outfits; each new set can be reused in every future episode.

## Final step: loudness for YouTube
Shorts sound best at about -14 LUFS. After rendering:
```bash
ffmpeg -i out/emu-war.mp4 -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k out/emu-war-final.mp4
```
