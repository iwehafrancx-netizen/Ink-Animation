#!/usr/bin/env bash
# Watch a finished video like the viewer does (user, Dec 3 2026: "settle down and watch it yourself").
# Makes contact sheets: 2 frames per second, 30 frames (15 s) per sheet, with the time stamped on each frame.
# Then READ EVERY SHEET and check: is the person/thing the voice names in frame? any wall/empty shot? backs of heads?
# someone blocking the lens? anybody frozen while others talk (background must be busy)? heads cut off? night/day right?
# Usage: bash tools/watch_video.sh out/<video>.mp4   -> out/watch/<name>/sNN.png
set -e
IN="$1"
NAME=$(basename "$IN" .mp4)
OUT="out/watch/$NAME"
rm -rf "$OUT" && mkdir -p "$OUT"
ffmpeg -loglevel error -i "$IN" -vf "fps=2,scale=216:384,drawtext=text='%{pts\:hms}':x=4:y=4:fontsize=18:fontcolor=yellow:box=1:boxcolor=black,tile=10x3" "$OUT/s%02d.png"
ls "$OUT"
