#!/usr/bin/env bash
# Builds ../output/How_To_Play_Beyblade_Like_A_Pro.mp4. Needs node+playwright, python3+numpy, ffmpeg, pico2wave (apt: libttspico-utils).
set -euo pipefail
cd "$(dirname "$0")"
WORK="${WORK:-$(mktemp -d)}"; OUT=../output/How_To_Play_Beyblade_Like_A_Pro.mp4
rm -rf "$WORK/frames"
python3 src/voice.py "$WORK/voice"
python3 src/audio.py "$WORK/voice" "$WORK/mix.wav"
node src/render.js "$WORK/frames" 4
ffmpeg -y -hide_banner -loglevel error -framerate 30 -i "$WORK/frames/f%05d.jpg" -i "$WORK/mix.wav" \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -preset slow -crf 19 -profile:v high -movflags +faststart -c:a aac -b:a 192k -shortest "$OUT"
echo "OK: $OUT"
