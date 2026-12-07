#!/usr/bin/env bash
cd /home/user/Ink-Animation
N=55663; SIZE=497; START=$(date +%s)
part() { i=$1; A=$((i*SIZE)); B=$((A+SIZE-1)); [ $B -ge $N ] && B=$((N-1)); P=out/scr/parts/p$(printf %03d $i).mp4
  for try in 1 2 3; do [ -s $P ] && return
    timeout 2400 npx remotion render out/scr/bundle Scarecrow $P --frames=$A-$B --muted --concurrency=1 --gl=swangle --timeout=300000 --log=error > out/scr/parts/log$i.txt 2>&1 || rm -f $P
  done; }
(part 43; part 94; part 102) & (part 44; part 95) & (part 68; part 101) & wait
echo "fix seconds $(( $(date +%s)-START ))"; ls out/scr/parts/p*.mp4 | wc -l
