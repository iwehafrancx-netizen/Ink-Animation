#!/usr/bin/env bash
# Render a composition in N parts (muted), then join them and add the voice with YouTube loudness.
# usage: bash tools/render_chunks.sh <CompId> <total_frames> <parts> <voice.wav> <out.mp4> [part_index_to_render]
set -e
ID=$1; TOTAL=$2; PARTS=$3; VOICE=$4; OUT=$5; ONLY=${6:-}
mkdir -p out/parts
SIZE=$(( (TOTAL + PARTS - 1) / PARTS ))
for i in $(seq 0 $((PARTS-1))); do
  [ -n "$ONLY" ] && [ "$ONLY" != "$i" ] && continue
  A=$(( i * SIZE )); B=$(( A + SIZE - 1 )); [ $B -ge $TOTAL ] && B=$(( TOTAL - 1 ))
  F=out/parts/${ID}_$i.mp4
  [ -s "$F" ] && { echo "part $i exists"; continue; }
  echo "part $i: frames $A-$B"
  npx remotion render src/index.ts $ID $F --frames=$A-$B --muted --concurrency=3 --timeout=300000 --log=error
done
if [ -z "$ONLY" ] || [ "$(ls out/parts/${ID}_*.mp4 | wc -l)" = "$PARTS" ]; then
  ls out/parts/${ID}_*.mp4 | sort -V | sed "s#^#file '$PWD/#;s#\$#'#" > out/parts/list.txt
  ffmpeg -v error -y -f concat -safe 0 -i out/parts/list.txt -i "$VOICE" -map 0:v -map 1:a -c:v copy \
    -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -shortest "$OUT"
  echo "joined -> $OUT"
fi
