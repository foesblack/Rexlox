#!/bin/bash
# Join the rendered chunks, upscale to 1920x1080, mux the final mix (AAC stereo 48 kHz). Run from episodes/LF002.
cd "$(dirname "$0")/.."
ls film/out/vid/*.mp4 | sort | sed "s|^|file '$PWD/|;s|$|'|" > film/out/concat.txt
ffmpeg -hide_banner -v error -y -f concat -safe 0 -i film/out/concat.txt -i film/out/mix.wav -map 0:v -map 1:a \
  -vf "scale=1920:1080:flags=lanczos,unsharp=5:5:0.45:5:5:0,format=yuv420p" -r 30 -c:v libx264 -preset medium -crf 18 -profile:v high \
  -c:a aac -b:a 256k -ar 48000 -ac 2 -shortest -movflags +faststart film/out/LF002_final.mp4
echo done
