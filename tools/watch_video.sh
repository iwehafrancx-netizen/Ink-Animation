#!/usr/bin/env bash
# WATCH a finished video frame by frame (user, Dec 3+4 2026: "watch every video yourself and find the mistakes").
# 1. tools/motion_check.py measures EVERY frame: cuts, STOP-AND-GO camera, POPs (things vanishing), BLANK frames.
# 2. sheets at 6 pictures per second (30 per sheet = 5 s), time stamped: out/watch/<name>/sNN.png
# 3. 36-pictures-per-second strips (1 s each) around every problem the measurement found: out/watch/<name>/d_<time>.png
# Then READ EVERY SHEET (checklist in docs/VIDEO_GUIDE.md section 10): named person/thing in frame and clear? whole body /
# vehicle in frame? anything blocking or too close? backs of heads? props visible in hands? anybody frozen? walls/empty shots?
# smooth follow? Fix, re-render, watch again.
# Usage: bash tools/watch_video.sh out/<video>.mp4
set -e
IN="$1"
NAME=$(basename "$IN" .mp4)
OUT="out/watch/$NAME"
rm -rf "$OUT" && mkdir -p "$OUT"
python3 tools/motion_check.py "$IN" --plot "$OUT/motion.png" --times "$OUT/problems.txt" | tee "$OUT/motion.txt"
ffmpeg -loglevel error -i "$IN" -vf "fps=6,scale=180:320,drawtext=text='%{pts\:hms}':x=3:y=3:fontsize=15:fontcolor=yellow:box=1:boxcolor=black,tile=10x3" "$OUT/s%02d.png"
if [ -s "$OUT/problems.txt" ]; then
  while read -r T KIND || [ -n "$T" ]; do
    S=$(python3 -c "print(max(0, $T - 0.5))")
    ffmpeg -nostdin -loglevel error -y -ss "$S" -t 1.0 -i "$IN" -vf "fps=36,scale=150:266,drawtext=text='%{pts\:hms} $KIND':x=2:y=2:fontsize=11:fontcolor=yellow:box=1:boxcolor=black,tile=12x3" -frames:v 1 "$OUT/d_${T}.png"
  done < "$OUT/problems.txt"
fi
ls "$OUT"
