#!/usr/bin/env bash
set -euo pipefail
work=$(mktemp -d);trap 'rm -rf "$work"' EXIT
g++ -O3 -std=c++17 tools/review/shade.cpp -o "$work/lmw-shade"
bun tools/review/ecosystem.ts | "$work/lmw-shade" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 1024x1024 -r 24 -i - -vf 'scale=720:720:flags=lanczos' -pix_fmt yuv420p -c:v libx264 -preset veryfast -threads 3 -crf 16 -movflags +faststart -an art/ecosystem/Little-Muslim-World-Characters-v0.9.6.mp4
