# Ink Animation: how this channel's videos are made (read before every new episode)

**Dec 10 2026: the USER writes the scripts; read playbook section 13 (understand + reread their script, new big places every video, real-looking monsters, no questions after "go").**

**FIRST read `docs/BLOXTOWN_PLAYBOOK.md` (user, Dec 5 2026: copy the Bloxtown Stories channel's format, with our own hero and touch) and `docs/VIDEO_GUIDE.md` (the master guide, user order Dec 4 2026) and follow its checklist on EVERY video:**
chase() cameras for anything moving (never chained stations = stop-and-go), 360 orbits where they belong, medium distance
(people 2.6-3.5 m, never < 2 m), Roblox-size props sticking out of the fist, 60 fps, numeric checks before rendering, and
WATCH every finished video frame by frame with `bash tools/watch_video.sh` (every frame measured + 36 pictures/s strips).

The user works **from a phone only**: never ask them to use a computer. They send a voiceover
(+ script text if they have it) in the chat; Claude does everything else and sends the finished
MP4 back in the chat. Don't re-render finished videos unless asked: apply feedback to the NEXT one.

## CURRENT STYLE (Dec 2026, user approved "you're getting it"): "In this town" Roblox story Shorts
- Look of the viral Roblox-Studio story Shorts (NOT ink): bright 3D, golden/soft sun, blue-violet shadow fill, light bloom,
  DOF only on close shots, full sets with neighbours/walkers. Engine: `src/engine/roblox/Rbx.tsx` (real R6 avatars from
  `public/rb/avatars/<name>/avatar.json` = real Roblox items from the MIT Town Story Engine repo, 33 available upstream;
  spring "bounce" posing: keys snap in 1.5-3 fr, overshoot, head last, walk lean/bob) + `src/engine/roblox/RbWorld.tsx`
  (sunset suburb). Example: `src/episodes/rbtest2/RbTest2.tsx` (approved test).
- Faces: per-character face sets (`faces.json`): user's classic face pack + the 24-expression set; talking mouths
  (`tools/rb_faces.py` keeps a face's eyes, draws mouth shapes) driven by voice loudness; faces swap 1 frame before the body.
- Motion/camera rules measured from the hits: `/home/user/kietsmall161203-arch/town-story-engine/bounce/STYLE.md` (if not
  cloned, clone it read-only) and laSenu/roblox-in-this-town `references/viral_patterns.md`. Shots 0.5-1.8 s, hard cuts,
  camera always drifting, punch on beats, shake only on screams. Captions: small bold 1-3 words lower third, key word yellow.
- Story format: "In this town/world, ..." rule in line 1, "You see," explains it, kid hero who is the odd one out,
  "Until one day...", twist that uses the rule cleverly, ~100-150 s, dialogue lines get their own voices (mouths move).
- Voice (user, Dec 3): the "tiny" fast narrator like the hits: make with Kokoro, then `asetrate=sr*1.35,atempo=1.08`
  (pitch ~+5 semitones, ~4.2 words/s) and scale every timing by 1/(1.35*1.08). Example: `public/town1`.
- Sound (user, Dec 3): NO synthesized beeps/booms/drones (sounded robotic/AI). Only real recordings: `public/sfx_src`
  (BigSoundBank ids) + Kenney/BigSoundBank in the Town Story Engine `assets/sfx`; ambience per place; music = real
  music-box notes. Recipe: `tools/town1_sound_real.py`.
- **Upload pack with EVERY finished video (user, Dec 3):** title, description (#shorts first), the YouTube settings to turn (category: Gaming + game title Roblox)
  on/off, and the SUBTITLES as a plain .txt file (user, Dec 3: NOT .srt; one spoken line per row, for YouTube's
  Auto-sync button) = `out/<name>_SUBTITLES.txt` from timings.json lines; send it + `out/<name>_upload.txt` with the MP4. ALSO paste the plain spoken words in the chat in a code block (user pastes
  them into YouTube Studio > Subtitles > Auto-sync; the .srt alone confused them).
- After EVERY finished video send a list of next stories (title + opening line); when the user picks one, write the
  COMPLETE story (any length) and make it.
- **Dec 3 study (read before every episode): `docs/in_this_town_study.md`.** User: bodies must BEND (elbows, knees, waist,
  head turns), the camera MOVES between people (orbit, swing round to someone behind, fly up/down between heights, slide,
  pull back) instead of cutting; cuts only sometimes; tiny details. Voice A for every episode.
- **Dec 3 engine (use for every new episode; example `src/episodes/numbers` = winter village):** `src/engine/roblox/Rig.tsx`
  (`RigAvatar`: R6 parts cut into upper/lower arm+hand, leg+foot, torso, real R15 clips via `animAt`, bending walk/run,
  arm IK poses like thinkIK/handsOnHead/mouthCover, feet locked to the ground), `src/engine/roblox/Models.tsx` (`RbModel id=`
  real Creator Store models: houses, fences, lamps, pines, desks, bus...), `src/engine/roblox/Drone.ts` (`droneAt(stations)`:
  the camera flies between stations around targets with arcs/lift, creeps and drifts at rest; Shot `pose:`), voice A =
  `tools/make_voice.py` then `tools/voice_a.py` ONCE (twice = double pitch), sound = `tools/numbers_sound_real.py` style +
  loudnorm -14 LUFS. Interiors as closed rooms (no void). Particles (snow) must stay >1.6 m from the lens (else white frames).
- Never let walkers/props cross the camera; check that faces are seen from the front (no backs of heads) on a preview sheet.
- **LIFE + WATCHING (user, Dec 3, after Sleep Swap v2): nobody on screen ever stands still.** Everyone in view is doing
  something even while the voice talks about someone else (chatting, nodding, looking around, phone, laughing, waving at
  passers-by, eating with hand to mouth, gardening, kids playing). Use `src/engine/roblox/Life.ts`: `addLife(actor, END,
  {mode, pool})` on EVERY actor (calm pool for story characters, full pool for extras; scripted keys always win), `route()`
  for walkers with purpose (walk, stop, do something, walk on, wave at whoever the story is about), extras that would block
  the lens are left out of the whole shot (`blocksLens` + per-shot set). Characters are busy BEFORE the voice names them
  (the mayor waves at neighbours before "the mayor"). Example: `src/episodes/swap/Swap.tsx`.
  The camera must show what the voice names AT that word: flights that pass walls/empty space/backs -> `cut: true`;
  never a camera behind a wall. Check positions numerically when unsure (bundle a debug export with esbuild and print
  camera + actor positions/`blocksLens` per time). **Before sending ANY video, watch all of it:**
  `bash tools/watch_video.sh out/<video>.mp4` and read every sheet (see the script's checklist); fix and re-render.

## OLDER STYLE (Nov 2026): "ink explainer" (user's reference channel: hand-drawn-looking 3D object explainers)
- Engine: `src/engine/ink/Ink.tsx` (IBox/ICyl/ISphere/ITorus/Ink = flat painted colour + dark pen outline + edge
  lines; `HatchCatcher` floors/walls show shadows as diagonal pen HATCHING; `InkLights`, `PaintedSky`) and
  `src/engine/ink/InkCaption.tsx` (lowercase heavy captions at the TOP, letter-by-letter wipe; red = problem,
  blue = numbers; `InkFrame` = no vignette). Example: `src/episodes/microwave` (narration via tools/make_voice.py,
  sfx/music synthesized in tools/micro_sound.py and mixed under the voice).
- Objects are the actors (googly eyes allowed), no stickmen unless asked. Diorama camera: slow push-ins, big
  pull-back reveals, 'zoom' fly-through cuts. Keep each phrase short; the camera shows the object being named.
- **Accuracy (user feedback): objects must look like the real thing, with real curves, not boxes.** Use real models drawn
  in ink (`InkModel id=...`, Poly Haven, glass becomes inked glass) and curved shapes: `IRBox` (rounded), `ILathe` (bottles,
  bulbs), `ITube` (wires, coils, drips). Split the script into its ideas and give each idea its own exact picture.
  Example: `src/episodes/bulb`. Check that labels and props fit inside the narrow vertical frame on the preview sheet.
- **Workflow now (user request, Nov 24): Claude WRITES the script** (short lines, true facts, ~150-175 words = ~1 min),
  saves it as `src/episodes/<ep>/script.txt`, the user records the voiceover and sends it, then Claude builds the video.
- Reference-channel techniques to use (studied 6 of @shirusekaii's Shorts): one world that the whole video lives in
  (a workbench, a street); the named part FLASHES lime-green for a moment when the voice names it; big arrows show
  motion/force (red = problem, e.g. "too heavy"); exploded views (parts lift apart in layers); comparison objects
  (plane, tank) for "harder than X"; "thousands" = a pile of tiny pieces pouring out; cut-aways into hidden parts;
  last shot loops back to the first shot.
- **Do better than his glitches**: nothing passes through anything (bins through arms, trash through cage bars, arrows
  through walls); nothing floats (everything rests on a surface with a contact shadow); grabbers really hold their
  object; crisp clean textures (no smeared blurry paint); captions always dark on a light area, never grey on grey;
  cut-aways show where we are (no shots into an empty grey void).
- **"Build it from scratch" format (user request, Nov 25; like the trash-truck reference):** teach the viewer to build the
  object step by step. Start with the simplest version ("stick a fan on a pole"), then: PROBLEM (shown in red: shaking,
  breaking, red arrow, red caption) -> FIX (the new part appears and flashes lime, then works). Repeat until the real,
  complete machine exists, end with a scale reveal + "Congratulations, you've built a ___". Every fix must be the true
  engineering reason. The object is built up on screen in ONE world, so each new part is added to the same model.
  Example script: `src/episodes/turbine/script.txt`.
  **Openings (user, Nov 25): most videos should START DIRECT** with the first build action, no intro line
  (e.g. "Stick a big fan on top of a pole. The wind pushes it, and it spins. Congratulations, you've made a spinning fan.
  But spinning isn't electricity..."). A "Let's build X" opener is fine sometimes, but not most of the time.
  The user approved the turbine script as is: don't change it.
- **Assembly feedback (user, Nov 25, turbine v2):** nothing is "already there". Every part ARRIVES (snappy fly-in with a
  little overshoot) and is FASTENED on screen with real tiny details even if the voice doesn't mention them: zip ties
  wrapping, bolts screwing in + a ratchet wrench (Poly Haven `ratchet_wrench`), U-bolts, couplings sliding onto shafts,
  plugs clicking in, a crane lifting sections. Parts must be physically possible (e.g. build the tower BESIDE the pole,
  then lift the head across; never slide parts through other parts). Draw everything accurately/cleanly (user liked the
  smooth white rotor, disliked the crude wooden fan). Highlight (lime flash) whatever is named. Camera + cuts FAST:
  short shots (2-4 s), quick moves, the camera jumps to what the voice names immediately. Ink outlines are thinner now
  (hull factor 0.0058, edge lines 1.4 px) - keep them thin. Example: `src/episodes/turbine`.
- **With EVERY finished video (user, Nov 25):** also give (1) a YouTube Shorts TITLE, (2) a DESCRIPTION with fitting
  hashtags (#shorts first), and (3) a TABLE of next-topic suggestions (topic + its direct opening line) so the user can
  pick the next one. When the user picks, write the ~2 min script (starts direct, true facts) into `src/episodes/<ep>/script.txt`.
- **Story videos with people (user, Nov 27): 3D ink world + 2D stickmen** (`Stick` billboard from
  `src/engine/real/Actors.tsx`, drawn by `drawStickman` with eyes/brows/mouth/talk/blink/walk/poses). Props held by
  people are drawn in 2D inside the stickman (`held: 'cup' | 'spoon' | 'clipboard' | 'pen'...`), so hands never
  miss a 3D object. Keep every camera ~3 m+ from people (full body + room), never let a person block the subject.
  Example: `src/episodes/mpembaink`.
  **Realism checklist (user, Nov 30)** - check every scene like real life before rendering: hands touch what they use
  (stirring hand INSIDE the bowl: kid stands at the table edge, bowl at the edge in front of him, other hand on the rim);
  rooms have ceilings/roofs (never sky above a classroom); an object is never in two places (a cup taken out of the
  freezer leaves the freezer); things put somewhere appear there; nobody walks through signs/walls/tables; writing goes
  in free space; boards/props match the time period of the scene. Turning in 2D = face, brows, hair, shoulders, arms
  and feet slide to that side (`face` -1..1); hands act with `act` ('explain','stir','write','laugh','think','ask','clap').
  Cameras: high (2.2-2.5 m), gently circling each scene (`orbitKeys`), ~3.5-4.5 m from people, fov ~48.
- Older styles (3D stickmen, voxel) stay in the repo for when the user asks for them.

## Format
- **Vertical YouTube Shorts: render new episodes at 1080x1920**, 30 fps (Shorts allow up to 3 minutes).
- **Long-form videos (user says "long form"): landscape 16:9, composition 1280x720** (fast; --scale must give whole pixels), rendered in parts with `out/parts/beast_render.sh`-style chunking so renders stay fast. Example: `src/episodes/beast`.
- Puppet extras: `held` 'ticket' | 'ball' | 'coin' | 'mic', `coins: n`, `blind`, `crouch` (0..1.6), poses 'cup' 'giveR'
  'takeL' 'mic' 'up' 'reach' 'offer' 'cheer'. Note: `faceCam` ADDS to `yaw`; to aim a body set `yaw` with `faceCam={0}`.
- Voiceover: `python3 tools/tighten_voice.py <in> public/<ep>/voice.wav 0.18 1.12` (cuts long pauses,
  speeds up slightly, -14 LUFS). Multiple files: join them in order first.
- Captions: `python3 tools/align_script.py public/<ep>/voice.wav src/episodes/<ep>/script.txt public/<ep>/timings.json`
  (write the script text from the audio if the user didn't send it; ask them to confirm unclear words).

## Look (from the reference channel the user wants to match)
- 3D stickmen (Puppet3D): white 3D head with drawn face, 3D body/clothes/hair/hats/props, thick black
  stick arms + legs, ball hands, big shoes. **Every person is a stickman** (StickCrowd for crowds).
- Worlds: simple 3D + realistic textures where it matters (Poly Haven PBR, real models, HDRI sky),
  soft shadows, glows. Keep renders fast: avoid million-triangle models.
- **Hands must touch what they use**: stand characters BEHIND desks/counters (pose 'type'), drivers
  use pose 'drive' (kart has a wheel). Never leave hands in the air on nothing.
- **Characters act with the audio**: use `act` ('explain' | 'excited' | 'worried' | 'think' | 'ask' |
  'proud'), swap() reactions on key words, `walkAlong()` to walk in/out. Nobody stands frozen.

## Detail standard (the user approved this format with the Mpemba Short: `src/episodes/mpemba`)
- Every frame looks like a real, lived-in place: real Poly Haven models (furniture, tools, food, glassware),
  PBR walls/floors, a photo sky behind windows, plus tiny details: frost (`Specks`), steam (`Steam`), dust in
  sunbeams (`SunBeam`), chalk writing, labels in the local language, names on objects, true historical facts.
- **Contact must be exact** (user feedback): hands grip the OUTSIDE of objects, surfaces touching, never inside or
  merged. Use 3D hand targets: `pose: {l3, r3}` + `still: true`, computed with `grip()` / `toLocal()` in
  `src/episodes/mpemba/Episode.tsx` (hand radius 0.056*scale + object radius). Bodies stand behind tables (not in them),
  objects rest ON surfaces (base at the top of the surface), each kid holds their own spoon, handshakes = palms touching.
- **When something changes on screen (writing on a board, a label, an object freezing), the camera must have it in
  frame at that moment**, e.g. the teacher writes "MPEMBA'S PHYSICS?" and the camera sees board + teacher.
- Build containers hollow (walls + floor) so cameras can look inside; never cover openings with planes.
- Vertical frames are narrow: keep 2-3 m from the subject; check every shot on a preview sheet first.
- Render fast: `out/mparts/run.sh` style = 4 separate render processes, `--concurrency=1`, small chunks
  (one browser per CPU core; more tabs in one process does NOT go faster and too many processes run out of memory).

## Camera (very important to the user)
- The camera shows exactly what the voice is talking about, timed to the words (`at: 'l5@3'`).
- **Each move is ONE smooth glide** (camAt is a time-based spline: eases in at the start, out at the
  end, no stop-and-go at middle keys). Don't add many tiny keys that make the camera creep
  "little by little"; prefer one clear move, then a new move or a new shot.
- Moves in all directions: orbits (`orbitKeys`), cranes up/down, sideways slides between subjects,
  push-ins, fly-throughs, chase cams; scene changes with whip / zoom / flash / dissolve.
- Check a preview sheet (`node tools/preview.mjs <Comp> f1,f2,...`) before the full render, and check
  the final MP4 for black frames before sending it.
