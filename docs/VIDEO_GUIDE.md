# THE VIDEO GUIDE (read ALL of it before every new video, and again before sending one)

The user's standing order (Dec 4, 2026): "Settle down and look at both the tiny details and the mistakes you make. Any video
you finish, you watch it frame by frame and find the mistakes. Write a guide that you follow on every video." This file is that
guide. It collects every rule the user has given since the start (Nov 2026) plus what the hit videos show. Details of body motion
and camera measurements: `docs/in_this_town_study.md`. Rules in CLAUDE.md still apply; this file wins where it is more specific.

---------------------------------------------------------------------------------------------------------------------------------
## 0. The checklist (do every step, every video)

1. Read this guide + CLAUDE.md. Read the memory notes. Look at what the user asked THIS time (it wins).
2. Story/script first (plain human words, true facts). For music memes: map the song's beats first (`public/<ep>/beats.json`).
3. Build. Every moving thing gets a TRACK (section 5), every moving subject gets a CHASE camera (section 3), every held object is
   Roblox-size and sticks out of the fist (section 6), everybody on screen is busy (section 7).
4. Numeric check BEFORE rendering (esbuild debug bundle, `out/dbg_src.ts` pattern): for every shot every 0.05 s print
   anyone < 1.25 m from the lens, cameras outside rooms/behind walls, vehicle speeds (no jumps, no reversing).
5. Preview sheet of the key moments (`node tools/preview.mjs <Comp> f1,f2,...`, frames are at the composition's fps!).
   A single plain light-blue tile in a preview is a known preview glitch; re-render that frame to be sure.
6. Full render (60 fps), join with the audio, loudnorm -14 LUFS.
7. WATCH IT, all of it (section 10): `bash tools/watch_video.sh out/<video>.mp4` = every frame measured by
   `tools/motion_check.py` + sheets at 6 pictures/s + 36 pictures/s close-ups around every flagged moment. Read every sheet.
   Fix and re-render until there is nothing left to fix. Never send a video you have not watched.
8. Send: MP4 + upload pack + subtitles .txt (if there are spoken words) + next ideas (section 1).
9. Write down any NEW mistake the user points out in section 11 of this guide (and the memory note), so it never comes back.

---------------------------------------------------------------------------------------------------------------------------------
## 1. Working with the user

- The user works from a PHONE ONLY. Never ask them to use a computer, run a command or open a file on a PC. Claude does everything
  and sends the finished MP4 in the chat. They follow in the Claude app.
- Explain in plain, simple words (layman's terms). Be honest about what is and isn't fixed. Encourage them.
- Writing the user will PUBLISH (titles, descriptions, story text) must sound like a real person wrote it: plain, natural, not
  dramatic movie-trailer lines.
- Never ask for passwords, cookies or keys in the chat. Keep their email and personal details private. Reference pictures from
  other channels are for study only, never published.
- Don't re-render finished videos unless asked: apply feedback to the NEXT one (exception: when they ask to fix this one).
- With EVERY finished video send:
  1. the MP4;
  2. `out/<name>_upload.txt` with: TITLE; DESCRIPTION (#shorts first, then fitting hashtags); YOUTUBE SETTINGS: made for kids No,
     altered content No (cartoon), Category Gaming, Game title Roblox (on the phone: studio.youtube.com in Chrome -> menu ->
     Desktop site -> Content -> the video -> Show more), comments On, remixing allowed, tags;
  3. SUBTITLES as a plain .txt file (one spoken line per row, NOT .srt) = `out/<name>_SUBTITLES.txt`, AND paste the words in
     the chat in a code block (they use YouTube Studio > Subtitles > Auto-sync). Music-only videos: say none are needed;
  4. a list/table of NEXT ideas (title + opening line). When they pick one, write the complete story and make it.
- Commit + push the code when done (branch named in the session). `out/` is not committed.

## 2. Format

- Shorts: 1080x1920, **60 fps** (the hit Roblox meme videos are 60 fps; motion looks smoother). Older episodes are 30 fps.
  With 60 fps: export `<EP>_FPS`, register the Composition with it, `simulate(keys, T, FPS)`, transition fades in frames x2.
  The shot engine reads the timeline's fps (`tl.fps`) - never hard-code 30 again (that bug made every camera run at half speed).
- Long form (user says "long form"): 1280x720 landscape, rendered in parts.
- Render: 4 parts in parallel, `--concurrency=1 --gl=swangle` (`out/gcf_render.sh` pattern; ~4 min per 1000 frames).

## 3. CAMERA (the user's biggest complaints - read twice)

### 3.1 Following anything that moves (walkers, runners, skaters, bikes, cars)
- Use `chase()` from `src/engine/roblox/Drone.ts`: the camera is LOCKED to the subject at a constant offset, so it moves at the
  subject's exact speed, smoothly, no stops. `yawOf` keeps it on the same side while the subject turns.
- NEVER chain drone stations to follow something (the old `follow()` with a station every 0.4 s): every station eases to a full
  stop, so the camera goes move-stop-move-stop. The user saw this twice. Stations are for still subjects only.
- Ease (slow down) only at the very start or end of a shot, never in the middle of a follow.
- The whole moving thing stays in frame: a bike with both wheels, a runner head to feet. If the subject would leave the frame,
  the framing is wrong - widen (5-7 m for a vehicle) or ride with it.
- Show HOW it moves: side-on tracking at wheel height for bikes/cars (wheels turning, road sliding past), front chase (camera
  riding backwards in front) for the hero, high wide for a group (ring/circle/chase). The hits film a crowd running down a
  street from above, gliding along with them.
- Nobody runs or drives INTO the lens: film from the side of their path (3/4 angle, 0.8-1.2 rad off the path line).

### 3.2 Orbits / 360
- The user wants the camera to go ROUND (360) in the right moments: `orbit({turns: 1})` = a full circle at an even speed
  (eases only 0.15-0.25 s at the ends). Use it for: a ring/circle of people or vehicles (go round the other way), a reveal of a
  group (a table, a gang), a ringing phone in a room, a hero moment. 1-3 orbits per Short; partial swings (0.1-0.3 turns) for
  side views and reactions.
- Inside rooms: check the orbit radius against the walls (camera never outside the room); raise the pitch (30-50 deg) where it
  passes behind seated people so it flies over their heads instead of brushing past them.
- Moving centre (a person who turns): give `orbit` a target function; it is smoothed.

### 3.3 Distance and height (the user: "the camera is too close")
- Default framing = head to knees or full body. One person: 2.6-3.5 m. Two people: 3.2-4 m. Groups: 5-8 m. Vehicles: 4.5-7 m.
- Close-ups (head + shoulders, ~2.0-2.3 m) only for the punchline / a key reaction, never two in a row, max ~15 % of the video.
  Never closer than 2.0 m to a face. Faces never fill the frame.
- Camera at chest/eye height (pitch 4-15 deg looking down) for people, a bit lower for vehicles; high (25-40 deg) for crowds.
- Aim the target at the chest (head - 0.25 to -0.3 m), not the eyes, so heads are not cut and bodies show.

### 3.4 What the camera shows
- Exactly what the voice/beat is about at that moment: the person named, the hand doing the action, the object that changes.
- Faces from the front or 3/4. No backs of heads, no "over the back" shots that hide the face of the one acting.
- Never behind a wall, inside a van/house, inside a person; never a plain wall or empty pavement; nothing big crosses the lens
  (`blocksLens` hides extras; story characters must be placed/filmed so they don't block).
- Shots 0.5-2 s (music memes ~1 s, one per beat-group), hard cuts on the beat, the camera always drifting or moving.
  Shake only on the big hits (drop, scream).

## 4. Story formats

- "In this town" stories (Dec 2026): rule in line 1, "You see,", odd-one-out kid hero, "Until one day...", twist using the rule,
  100-150 s, voice A narrator (`tools/make_voice.py` then `tools/voice_a.py` ONCE), dialogue gets own voices, side characters
  slower so every word is heard. Captions: small bold 1-3 words lower third, key word yellow.
- Music memes ("Grandma's cool friends" style, Dec 2026): a viral song, no narrator. Title at the top in two colours
  ("Grandma's" red + " cool friends :"), name tags ("Thunder Gus :") on each reveal, countdown 3-2-1 on the beats, everything
  hits on the beat, the DROP = the big change. The hit references (hawksrbx, 0.6-7.8 M views) are ~16 s and keep ONE character
  per shot for 1-2 s at medium distance; ours can be longer (39 s) but must stay just as clear.
- Each new video must differ from the references (own story, own world) while keeping their energy.

## 5. Moving things (vehicles, skateboards, flying objects)

- Paths are TIME-CORRECT splines (`crAt` in `src/episodes/gcf/Gcf.tsx`: tangents = real velocities). The old uniform
  Catmull-Rom overshot when keys were far apart in time: a bike flew 15 m ahead and came back = "the bike disappeared".
- After building tracks, print every vehicle's speed per frame: no spikes, no reversing, no sudden stops (unless scripted).
- Wheels spin with the distance travelled; bikes lean into turns; riders sit ON the seat with hands ON the grips.
- Vehicles never pass through people, props or each other; check the circle/stop positions against everyone's positions.

## 6. Props in hands (user, Dec 4: "the phone was inside his hand")

- A Roblox hand is a ~0.3 m block. A held object must be BIGGER than the hand and STICK OUT past the fist (only its end inside),
  Roblox-gear style: phones ~0.4-0.5 m, cups ~0.25 m, cones, tools, rifles across both hands. Small real-size props vanish.
- The object must face the right way for the action: looking at a phone = phone stands UP out of the fist, screen to the face;
  phone call = phone along the side of the head at the ear; a handset spans ear to mouth.
- To find the hand's directions in a pose, put 3 coloured marker boxes in the hand (-y red, -z lime, +x blue), render one still,
  read the directions, then compute the rotation (three.js `Euler.setFromRotationMatrix`). Don't guess.
- Check each prop from the actual shot camera: it must be clearly visible at the moment it matters.
- Contact: hands grip the outside, objects rest ON surfaces, nothing floats or passes through anything, an object is never in
  two places, things taken from somewhere leave that place.

## 7. Bodies and life

- Bodies BEND (elbows, knees, waist, head turns), pose-to-pose on springs with overshoot (`Rig.tsx`, R15 clips).
- NOBODY on screen stands still: `addLife` on every actor (calm pool for story people, full pool for extras), `route()` walkers
  with purpose; people are busy BEFORE they are named. Reactions 6-8 frames after an event, head first, never in sync.
- Faces swap 1 frame before the body; talking mouths follow the voice; shock faces sparingly.
- Sets are full and lived-in: neighbours, walkers, tiny details, real models (`RbModel`), interiors as closed rooms with ceilings.

## 8. Sound

- Only real recordings (no synthesized beeps/booms/drones): `public/sfx_src`, Kenney/BigSoundBank; ambience per place; music =
  real instruments or the chosen song. Loudnorm -14 LUFS (TP -1.5).

## 9. Look

- Roblox-Studio look: bright 3D, warm sun, blue-violet shadow fill, light bloom, DOF only on close shots.
- Text: bold Montserrat 900 with a dark outline; readable on the phone; never covering faces.

## 10. Watching the finished video (mandatory)

`bash tools/watch_video.sh out/<video>.mp4` does three things:
1. `tools/motion_check.py` reads EVERY frame (60 per second) and lists: cuts, STOP-AND-GO (camera slows to nothing between two
   moves inside one shot), POP (a sudden jump inside a shot: something vanishing/appearing), BLANK frames. Fix every STOP-AND-GO
   and POP that is not a deliberate cut.
2. Sheets at 6 pictures per second for the whole video (out/watch/<name>/sNN.png).
3. 36-pictures-per-second strips (`dNN_*.png`) around every flagged moment, so fast mistakes (a one-frame flash, a bike
   popping, a hand through a face) are seen.
Read every sheet and ask for each moment: is the named person/thing in frame and clear? whole body/vehicle in frame? anything
blocking the lens or too close? backs of heads? props visible in the hands? anybody frozen? walls/empty shots? smooth follow?
Then fix, re-render the affected parts, and watch again.

## 11. Mistakes already made (never again)

| Date | Mistake | Fix |
|---|---|---|
| Dec 3 | extras frozen until named | Life system on everyone |
| Dec 3 | camera on walls / backs of heads / behind walls | numeric camera checks, cut instead of flying through walls |
| Dec 3 | synthesized sounds sounded robotic | real recordings only |
| Dec 3 | .srt subtitles confused the user | plain .txt, one line per row |
| Dec 4 | follow camera moved-stopped-moved | `chase()`; never chained stations |
| Dec 4 | no 360 where it belonged | `orbit({turns: 1})` on circles, reveals, hero moments |
| Dec 4 | phones invisible (inside the fist) | Roblox-size props sticking out, marker test for direction |
| Dec 4 | camera too close | distances in 3.3 |
| Dec 4 | bike "disappeared" (path overshoot + bike leaving frame) | time-correct splines, speed check, wider chase framing |
| Dec 4 | engine hard-coded 30 fps | `tl.fps` |
| Dec 4 | a bully ran into the lens; one-frame flashes of backs/empty pavement | film from the side of the path; 36 fps strips |
