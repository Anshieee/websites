# Formant music session

The speaker and turntable use the same three original 16-bar arrangements. Each runs four stereo parts on one Web Audio clock. Music production is offline. The browser fetches only local assets and decodes the selected track on demand. Each stem includes a short wrap at either end so that MP3 encoder padding falls outside the musical loop.

## Rebuilding

Use Python 3.12, FFmpeg with libmp3lame, FluidSynth 2 and Node 22 or later. From the repository root run the following commands in a separate local environment.

```sh
python -m venv .motif/audio-venv
.motif/audio-venv/bin/python -m pip install -r framework/formant/music/requirements.txt
npm install --prefix framework/formant/music --ignore-scripts --no-package-lock
.motif/audio-venv/bin/python framework/formant/music/render.py
node framework/formant/music/test.mjs
node framework/pair-test.mjs
```

The script updates the twelve MP3s and the generated waveform data on line two of `dist/vision/pairs/formant/main.mjs`. Stereo audition mixes go into `.motif/audio`. Set FORMANT_LIBS to the npm package directory or FORMANT_OUT to an isolated candidate directory to override the defaults.

The acoustic piano uses the Salamander Grand Piano V3 recordings. pretty_midi sequences the other instrument parts and FluidSynth renders them with the bundled TimGM6mb bank. Fluid Music drum libraries supply the 808 and 909 recordings. Pedalboard handles the EQ, compression, chorus, delay and reverb. See the credits in the pair directory.

After any rebuild, stage the reviewed files with the pair compiler. Test playback, changing the song before decoding finishes, muting individual parts, dragging the turntable and returning from a source endpoint. Refresh the review receipt before deployment.
