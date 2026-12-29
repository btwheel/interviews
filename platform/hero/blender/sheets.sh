#!/bin/sh
# Turns the frames of wolf.py and climb.py into the pictures of the site: one sheet per coat, one strip for the coin.
#   sheets.sh <folder with wolf frames> <folder with objects>
set -eu
OUT="$(cd "$(dirname "$0")/../../../site/images" && pwd)"
export MAGICK_THREAD_LIMIT=4
# Every frame of every coat is cut to the same box; a frame of wolf.py is 561 x 459, 170 pixels per 100 units. CELL in hero.js repeats this box in units.
BOX=510x310+17+67
for coat in wolf pal-1 pal-2 pal-3 pal-5; do
  size=50%; [ "$coat" = wolf ] && size=90%
  (cd "$1" && magick montage "$coat"-gallop-*.png "$coat"-walk-*.png "$coat"-leap-*.png "$coat"-idle-*.png "$coat"-howl-*.png -crop "$BOX" +repage -resize "$size" -background none -tile 7x11 -geometry +0+0 "sheet-$coat.png" && cwebp -quiet -q 68 -alpha_q 75 -m 6 "sheet-$coat.png" -o "$OUT/wolf-$coat.webp") &
done
wait
(cd "$2" && magick montage coin-*.png -resize 112x112 -background none -tile 16x1 -geometry +0+0 strip.png && cwebp -quiet -q 86 -alpha_q 90 -m 6 strip.png -o "$OUT/climb-coin.webp")
(cd "$2" && cwebp -quiet -q 86 -alpha_q 90 -m 6 bowl.png -o "$OUT/climb-bowl.webp")
