#!/usr/bin/env bash
cd /home/user/Ink-Animation
N=10590; C=40
mkdir -p out/bell2; SIZE=$(( (N+C-1)/C )); START=$(date +%s)
part() { i=$1; A=$((i*SIZE)); B=$((A+SIZE-1)); [ $B -ge $N ] && B=$((N-1))
  for try in 1 2 3; do [ -s out/bell2/p$i.mp4 ] && return
    timeout 2400 npx remotion render out/bell2/bundle Bell2 out/bell2/p$i.mp4 --frames=$A-$B --muted --concurrency=1 --gl=swangle --timeout=300000 --log=error > out/bell2/log$i.txt 2>&1 || rm -f out/bell2/p$i.mp4
  done; }
worker() { for i in $(seq $1 2 $((C-1))); do part $i; done; }
for w in 0 1; do worker $w & done; wait
echo "frames $N seconds $(( $(date +%s)-START ))" > out/bell2/time.txt
