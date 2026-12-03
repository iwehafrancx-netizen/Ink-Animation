# "In this town" style study (Dec 3, 2026): motion, camera, acting

Sources (read in full): Town Story Engine `bounce/BOUNCE_ANIMATION_GUIDE.md` + `STYLE.md` (967 frames of Roblox Shorts with 85 M
views measured at 30/60 fps, curve-fitted), laSenu `roblox-in-this-town` references (viral vs weak "In this town" videos measured,
Nov 2026), Ricksclip- `references/camera_moves` (490 camera flights measured in 26 Rick's Clips films) and MikelFR17 ricks-clips
reference (14 shorts, 10-35 M views). Plus 120 frames from top "In this town" compilations (1.4 M views) and their full scripts.

## 1. User's requirements (Dec 3)
- Bodies must BEND: elbows, knees, waist, head turns/tilts, hands. No stick-straight blocks.
- The camera MOVES between people instead of cutting: orbits (360), swings round to whoever is behind, flies up from a
  low person to a high one and back down, slides left/right, pulls back. Cuts only sometimes.
- Tiny details sell the expression.
- Voice: voice A (Kokoro am_adam+am_puck blend, pitch x1.4, total speed x1.3) for every episode.

## 2. Body motion (measured)
- Pose to pose, fast, on a spring: hold almost still, snap to the next pose in 1.5-3 frames, overshoot 7-20 % (pop moves ~47 %),
  one wobble, still 3-6 frames later; next pose about every 9-10 frames.
- Overlap order: face swap -> body +1 fr -> head +1 fr (overshoots most) -> arms +1 fr (second arm +0.5-1 fr). Gestures reverse it:
  arm drives, torso +1 fr, head +1.5-2 fr. Carried props trail the hand 1.5-2 fr.
- Living characters NEVER hold still: +-1-2 deg drift on torso roll and head tilt/nod/turn and arms, periods 47/71/89 frames.
  Attitude stance: body rolled ~10 deg about the hips, head rolled the same way, legs +-5 deg apart, arms slightly out.
  Dead/asleep = exactly still.
- Walk: step 5 fr, legs +-30, lean 7, bob 0.035 stud, arms +-30 one frame behind legs, head bob 3 deg, body roll -3 toward the
  stance leg; feet locked to distance (no skating); start/stop with accel 2-4 fr / decel 4-6 fr; stop = torso pitches 5-14 deg past
  then wobbles back, head whips last.
- Run: step 3.75 fr, legs +-42, lean 20, arms +-45.
- Turn in place: mini crouch 1.5 fr, 180 deg in ~3 fr, feet lead, torso +0.7 fr, head +0.8 fr, outside arm flies out 16 deg, head
  tilts 12 deg into the turn.
- Shock: face swap first; sink 0.22 stud with arms down/out 45 deg, then hands to the head (swing 175, raise +10) with +10 %, small
  rebound. Point: 1.5 fr whip, 20-35 % overshoot, head/torso follow 1.5 fr later. Wave: arm up (swing 162, raise -25), rock +-15 deg
  2 fr travel + 2 fr hold, 8 fr per cycle, head tilts toward the arm. Nod: 12 deg in 2 fr, hold 3, up 3, overshoot 25 %.
  Look: head turns in 3 fr (+15 %), torso twists 25 % of it 1 fr later.
- Sit: turn back to seat, lean 22 deg + arms reach, drop 2 fr, torso folds 36 deg on impact then unfolds, head whips 42 deg, arms
  fling out and settle "propped" 38 deg, legs open in a V. Sitting sway +-5 deg on 22 fr.
- Overhead arms: swing forward-up (swing = 180 - fwd, raise = -out); never raise sideways past ~100 deg (arm detaches).
- Loops (scrub, laugh, cry heave) are trapezoids: 2 fr travel, 2-3 fr hold with a 1-frame bump, not sines.
- Real Roblox animations exist as data (`assets/anims/r6.json` 30 clips, `r15.json` 25 clips with elbows/knees/feet/hands:
  idle, walk, run, wave, point, cheer, laugh, biglaugh, clap, confused, hello, salute, tilt, agree, disagree, sad, sit, hold...).
  Use R15 clips on a bending rig (upper/lower arm + hand, upper/lower leg + foot, upper/lower torso) for natural bends.
- Activity, not idle: every extra does what the place is for (eating, sweeping, phone scrolling, chatting with gestures).
- Reactions of others: start 6-8 fr after the event, head snaps first, body 3-6 fr later; extras never in sync.
- Talking mouths only for real dialogue; screams/grunts use one strong face. Faces swap 0-3 fr BEFORE the word, a blink covers
  the swap. Shock faces at most ~2 per video.

## 3. Camera (measured)
- "Places, not shots": the camera travels through a place like a drone; it is moving 82-96 % of the time; 49-83 % of cuts stay
  in the same place; Rick's camera flies 31-51 % of the time, rests (with a creep) 30-45 %, median flight 0.9-1.2 s, 1-4 flights of
  3 s+ per film, first flight under 1 s, only 1-5 hard cuts per minute.
- Default player camera: FOV 55-70, camera 2-6 studs above head height looking down 15-30 deg, 9-16 studs away, the place and its
  people in frame; 2+ people in 40-60 % of shots; close-ups only 10-15 % (punchlines, the key reaction), never two in a row.
- Moves and when:
  - Creep in on talk (face grows 10-20 % over the line), push-in to land on the named thing (0.6-1.2 s).
  - Orbit round the speaker (quarter circle + crane down) at the emotional peak only; up to 60-70 deg round a face.
  - Push + truck arc to ARRIVE BESIDE the next person (curve past a foreground object); pull + truck to bring a second person in.
  - Swing to someone behind: the camera arcs round (not a cut); stay on the old framing, then swing in ~0.6 s.
  - Crane up/down between people at different heights; huge-tiny vertical tilt for height.
  - Pull back (+ crane up) = reveal/turn; end = pull back to the calm hero, then creep in.
  - Attention chain: one flight with 3-5 short landings (face, hand, object, result, reaction).
  - Travel along a set line (road, sidewalk, corridor) to join places without cuts; ride with the moving thing at the climax.
  - Change of place: dissolve WHILE flying (0.2-0.3 s), fly through a door/window, a foreground wipe; hard cut only for impacts and
    punchlines.
- Every shot opens already moving and eases out, then drifts slowly; the camera never bounces (characters do). Impact kick and
  scream shake are short. No rotation speed between ~4 deg/s and a whip (it strobes without motion blur).
- Framing: faces in the upper half, caption band free; whoever speaks faces the camera ~45 deg; groups open toward the camera in a
  horseshoe; keep the 180-degree line; line of sight free of walls/props; never inside a head; seated heads ~1.5 studs lower.

## 4. Look
- Bright saturated "Future" lighting, blue-violet shadow fill, bloom only on bright/emissive things, DOF on medium/close only,
  distance haze, sets full of life (people doing things, props, signs/calendars/clocks that say the sentence).
- Comic stickers on words ("ZZZ", "???", "!", speed lines, "1 HOUR LATER"), one at a time, never over a face.
