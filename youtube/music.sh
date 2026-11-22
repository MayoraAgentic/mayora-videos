#!/bin/bash
set -eu
repo=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p "$repo/output/youtube"
cd "${SA3_MLX:-$HOME/Developer/stable-audio-3/optimized/mlx}"
for spec in recomendar:45:481 excepcion:50:482 pregunta-real:55:483; do
 IFS=: read -r name seconds seed <<< "$spec"
 ./sa3 --dit sm-music --decoder same-s --seconds "$seconds" --steps 8 --seed "$seed" --out "$repo/output/youtube/$name.wav" --prompt "$seconds-second instrumental electro-funk product film, warm syncopated electric bass, dry drums, restrained Rhodes chords and a playful melodic hook. Lean opening, open up harmonically halfway through, leave space for interface taps, resolve naturally in final four seconds. No voices."
done
