#!/usr/bin/env bash
set -eo pipefail
actor=${1:-zayd}
case "$actor" in zayd) output=art/kamil/Kamil-v0.9.4.mp4;; maryam) output=art/maryam/Maryam-v0.9.5.mp4;; *) echo "Use zayd or maryam"; exit 1;; esac
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
g++ -O3 -std=c++17 tools/review/shade.cpp -o "$work/lmw-shade"
bun tools/review/motion.ts "$actor" >"$work/mesh.bin"
"$work/lmw-shade" <"$work/mesh.bin" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 1024x1024 -r 24 -i - -vf 'scale=640:640:flags=lanczos' -pix_fmt yuv420p -c:v libx264 -preset veryfast -crf 15 -threads 3 -movflags +faststart -an "$output"
