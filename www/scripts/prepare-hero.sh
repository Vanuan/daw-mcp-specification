#!/bin/sh
# Regenerates the responsive hero image variants from the design source with ImageMagick.
set -eu
cd "$(dirname "$0")/.."
SRC="design/hero-cafe-producer-source.jpeg"
OUT="public/images"
mkdir -p "$OUT"

magick "$SRC" -auto-orient -strip -filter Lanczos -resize '1600x' \
  -interlace Plane -sampling-factor 4:2:0 -quality 82 \
  "$OUT/hero-cafe-producer-1600.jpg"
magick "$SRC" -auto-orient -strip -filter Lanczos -resize '900x' \
  -interlace Plane -sampling-factor 4:2:0 -quality 82 \
  "$OUT/hero-cafe-producer-900.jpg"
magick "$SRC" -auto-orient -strip -filter Lanczos -resize '1600x' \
  -quality 78 -define webp:method=6 \
  "$OUT/hero-cafe-producer-1600.webp"
magick "$SRC" -auto-orient -strip -filter Lanczos -resize '900x' \
  -quality 78 -define webp:method=6 \
  "$OUT/hero-cafe-producer-900.webp"

identify "$OUT"/hero-cafe-producer-*
