#!/usr/bin/env bash
# Run from the portfolio root. Only finished assets in dist/films are served.
# Pass a local copy of the original reference material (the Motif public folder).
# Reads thumbs/*.jpg, covers/{2,15}.jpg and editions/pairs/formant/*.mp3.
set -euo pipefail
export MATERIAL="$1"
export RUSHES="$(mktemp -d)"
trap 'rm -rf -- "$RUSHES"' EXIT
root="$MATERIAL/editions/pairs/formant"
mkdir -p dist/films
g++ -std=c++17 -O3 -ffast-math -march=native -fopenmp film-source/run.cpp -o "$RUSHES/movie"
capture(){
  "$RUSHES/movie" "$1" "$2" 1600 900 "$3" 0 24 |
    ffmpeg -loglevel error -f rawvideo -pix_fmt rgb24 -s:v 1600x900 -framerate 24 -i pipe:0 -threads 3 -c:v libx264 -crf 13 -preset veryfast -pix_fmt yuv420p -g 24 -y "$RUSHES/$4.mp4"
}
capture 0 0 164 sea
capture 0 1 139 close
capture 1 0 155 silk
capture 1 1 122 folds
capture 2 0 140 blue
capture 2 1 101 pleat
for pair in 'sea kelp' 'silk motif' 'blue compose'; do
  set -- $pair
  src="$RUSHES/$1.mp4"
  ffmpeg -loglevel error -ss 1.36 -i "$src" -vf crop=900:900 -frames:v 1 -q:v 2 -y "dist/films/$2.jpg"
  ffmpeg -loglevel error -i "$src" -filter_complex "[0:v]trim=end_frame=114,crop=900:900,scale=672:672:flags=lanczos,split=2[v][b];[b]reverse,setpts=PTS-STARTPTS[rev];[v][rev]concat=n=2:v=1:a=0[film]" -map '[film]' -movflags +faststart -c:v libx264 -maxrate 2300k -bufsize 2800k -preset medium -crf 22 -threads 6 -y "dist/films/$2-loop.mp4"
done
for args in '0 kelp rain 22.875 21.125' '1 motif signal 20 18.55' '2 compose bus 16.5417 15.1'; do
  set -- $args
  sound="$root/$3"
  for format in 'wide 1600x900 4850k 6060k' 'portrait 720x1080 3400k 4100k'; do
    read -r CUT size rate buffer <<<"$format"
    export CUT
    quality=18; preset=fast
    if [[ $CUT == wide ]]; then quality=19; preset=medium; fi
    movie=dist/films/$2.mp4
    if [[ $CUT == portrait ]]; then movie=dist/films/$2-portrait.mp4; fi
    node film-source/edit.cjs "$1" | ffmpeg -loglevel error -f rawvideo -pix_fmt rgba -s:v "$size" -framerate 24 -i pipe:0 \
      -i "$sound-beat.mp3" -i "$sound-bass.mp3" -i "$sound-keys.mp3" -i "$sound-air.mp3" \
      -filter_complex "[1:a]volume=.84,afade=t=in:d=4[r];[2:a]volume=.85,afade=t=in:d=1[b];[3:a]volume=1.22[k];[4:a]volume=.89[h];[r][b][k][h]amix=inputs=4:normalize=0,volume=1.08,alimiter=limit=.90:level=0,afade=t=in:d=0.32,afade=t=out:st=$5:d=1.37[a]" -map 0:v -map "[a]" -t "$4" -c:a aac -b:a 160k -c:v libx264 -crf "$quality" -maxrate "$rate" -bufsize "$buffer" -g 36 -preset "$preset" -threads 6 -pix_fmt yuv420p -movflags +faststart -y "$movie"
  done
done
