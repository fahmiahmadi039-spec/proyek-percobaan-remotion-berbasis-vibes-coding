#!/bin/bash
cd /home/claude/grit
mkdir -p out/parts
DURS=(16 18 20 20 20 22 22 22 20 20 28 12 8)
start=0
i=0
for d in "${DURS[@]}"; do
  i=$((i+1)); n=$(printf 's%02d' "$i")
  f0=$((start*30)); f1=$(((start+d)*30-1))
  if [ ! -f out/parts/$n.mp4 ]; then
    npx remotion render src/index.tsx Grit out/parts/$n.tmp.mp4 --frames=$f0-$f1 --codec=h264 --crf=17 --pixel-format=yuv420p --log=error >> out/render.log 2>&1 && mv out/parts/$n.tmp.mp4 out/parts/$n.mp4 && echo "done $n" >> out/progress.txt
  fi
  start=$((start+d))
done
echo ALLDONE >> out/progress.txt
