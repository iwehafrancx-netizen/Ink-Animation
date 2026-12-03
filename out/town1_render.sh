#!/usr/bin/env bash
cd /home/user/Ink-Animation
N=$(node -e "const T=require('./public/town1/timings.json');console.log(Math.ceil((T.duration+1.5)*30))")
mkdir -p out/t1; SIZE=$(( (N+3)/4 )); START=$(date +%s)
part() { i=$1; A=$((i*SIZE)); B=$((A+SIZE-1)); [ $B -ge $N ] && B=$((N-1))
  for try in 1 2; do [ -s out/t1/p$i.mp4 ] && return
    timeout 3000 npx remotion render src/index.ts Town1 out/t1/p$i.mp4 --frames=$A-$B --muted --concurrency=1 --gl=swangle --timeout=300000 --log=error > out/t1/log$i.txt 2>&1 || rm -f out/t1/p$i.mp4
  done; }
for i in 0 1 2 3; do part $i & done; wait
echo "frames $N seconds $(( $(date +%s)-START ))" > out/t1/time.txt
