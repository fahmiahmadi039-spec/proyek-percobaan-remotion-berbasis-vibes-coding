#!/usr/bin/env bash
# Render per scene ke out/parts/sNN.mp4 lalu gabungkan (concat demuxer, -c copy).
set -u
cd "$(dirname "$0")/.."
CH=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | head -1)
mkdir -p out/parts
# mulai dur (detik) per scene
SCENES="0:25 25:23 48:26 74:24 98:27 125:25 150:15 165:19 184:6"
i=0
for sc in $SCENES; do
  i=$((i+1)); n=$(printf 's%02d' "$i")
  st=${sc%%:*}; du=${sc##*:}
  a=$((st*30)); b=$(((st+du)*30-1))
  if [ -s out/parts/$n.mp4 ]; then echo "skip $n"; continue; fi
  npx remotion render src/index.ts Range out/parts/$n.tmp.mp4 --frames=$a-$b --browser-executable="$CH" --concurrency=2 --log=error --codec=h264 --crf=18 && mv out/parts/$n.tmp.mp4 out/parts/$n.mp4
  echo "done $n $(date +%T)"
done
: > out/parts/list.txt
for f in out/parts/s0*.mp4; do echo "file '$(basename $f)'" >> out/parts/list.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i out/parts/list.txt -c copy out/video-silent.mp4 && echo ALLDONE
