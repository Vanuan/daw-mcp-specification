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

# Clean 16:9 crop used inside the Vision page "Untethered On-the-Go Rig" card.
magick "$SRC" -auto-orient -strip -crop 1800x1012+0+100 +repage -resize '1200x' \
  -interlace Plane -sampling-factor 4:2:0 -quality 82 \
  "$OUT/vision-card-cafe.jpg"
magick "$SRC" -auto-orient -strip -crop 1800x1012+0+100 +repage -resize '1200x' \
  -quality 78 -define webp:method=6 \
  "$OUT/vision-card-cafe.webp"

identify "$OUT/vision-card-cafe.jpg" "$OUT/vision-card-cafe.webp"

# Four task-tailored vision UI mockups (Sketch, Sculpt, Groove, Space).
for mode in sketch sculpt groove space; do
  VISION_SRC="design/vision-${mode}-source.jpeg"
  magick "$VISION_SRC" -auto-orient -strip -filter Lanczos -resize '1200x' \
    -interlace Plane -sampling-factor 4:2:0 -quality 82 \
    "$OUT/vision-${mode}.jpg"
  magick "$VISION_SRC" -auto-orient -strip -filter Lanczos -resize '1200x' \
    -quality 78 -define webp:method=6 \
    "$OUT/vision-${mode}.webp"
  identify "$OUT/vision-${mode}.jpg" "$OUT/vision-${mode}.webp"
done
