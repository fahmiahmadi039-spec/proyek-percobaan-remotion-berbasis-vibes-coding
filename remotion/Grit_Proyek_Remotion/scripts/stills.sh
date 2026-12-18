#!/bin/bash
# usage: stills.sh name frame [frame...]
cd /home/claude/grit
mkdir -p out/stills
for f in "$@"; do npx remotion still src/index.tsx Grit out/stills/f$(printf '%05d' $f).png --frame=$f --log=error 2>&1 | tail -3; done
