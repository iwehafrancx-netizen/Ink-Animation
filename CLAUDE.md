# Ink Animation: how this channel's videos are made

**Dec 18 2026, user order: ALL old rules are erased. The ONLY rules are in `docs/BLOXTOWN_PLAYBOOK.md` (THE BOOK, written from the 4 reference videos).
Read the whole book before every video and reread it while building. Ignore old rules anywhere else (old docs,
old episode comments, git history).**

The user works from a phone only: never ask them to use a computer, never ask questions once they say go.
They write the script; Claude builds everything and sends the finished MP4 in the chat.

## Tools (how-to only, not rules)
- Episode engine example: `src/episodes/bell` (Remotion + R3F, 1080x1920, 60 fps; `core.tsx` actors/cameras,
  `drone()`/`st()` camera moves, real Poly Haven models via `src/episodes/scarecrow/Glb.tsx`).
- Roblox people: `src/engine/roblox/Rig.tsx`, avatars in `public/rb/avatars`, faces in `faces.json`.
- Voices: `tools/make_voice.py`, then `tools/voice_a.py` once, side characters with `tools/voice_a_lines.py`.
- Sound from real recordings only (`public/sfx_src`, Town Story Engine `assets/sfx`), recipe `tools/bell_sound.py`,
  loudnorm -14 LUFS.
- Render in chunks (`out/bell_render.sh` style, 4 workers), fix each chunk's first frame, concat with the mix,
  then `bash tools/watch_video.sh out/<video>.mp4`.
- Commit and push to the session branch only.
