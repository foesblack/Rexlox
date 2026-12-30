#!/bin/bash
# Render every babak in 900-frame chunks at scale S (resume: finished chunks are kept). Run from episodes/LF002.
cd "$(dirname "$0")/.."
export REXLOX_BROWSER=${REXLOX_BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell} REXLOX_GL=${REXLOX_GL:-swangle}
S=${S:-0.5}; mkdir -p film/out/vid
for B in ${BABAK:-$(seq 1 20)}; do BB=$(printf %02d $B)
  N=$(node -e "const p=require('./film/out/plan.json').filter(x=>x.bab==$B);console.log(Math.round((p[p.length-1].t1-p[0].t0)*30))")
  for ((a=0; a<N; a+=900)); do b=$((a+899<N-1?a+899:N-1)); f=film/out/vid/${BB}_$(printf %05d $a).mp4
    if [ -s "$f" ] && ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$f" | grep -qx $((b-a+1)); then continue; fi
    echo "$(date +%T) babak $BB frames $a-$b"
    npx remotion render out/bundle FILM-$BB "$f" --frames=$a-$b --props="{\"bab\":$B,\"s\":$S}" --concurrency=4 --log=error --muted || echo "FAIL $f"
  done
done
echo DONE
