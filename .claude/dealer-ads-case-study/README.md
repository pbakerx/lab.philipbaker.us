# Render harness for /dealer-ads-case-study

Every picture and video on the page is a headless-Chrome render of the shipped ad code,
with three substitutions made at request time (nothing in the source folders changes):

- **Logos** → a neutral "BRAND / Parts + Service" placeholder (`lib.cjs` `neutralLogo`).
- **Dealer names** → invented ones (`dealers.cjs`). No real dealer name may appear.
- **Leftover marks** → `clean-art.py` blurs shirt lettering and three grille emblems into
  copies under `$SCRATCH/clean/`; `lib.cjs` serves those copies in place of the originals.

Run from the repo root with a static server on port 8931 over the repo
(`python3 -m http.server 8931 --bind 127.0.0.1`):

```bash
export SCRATCH=/tmp/dealer-ads-render
python3 -I .claude/dealer-ads-case-study/clean-art.py     # once
node .claude/dealer-ads-case-study/all.cjs wall           # img/wall/*.jpg (36 tiles)
node .claude/dealer-ads-case-study/all.cjs stills         # hero, summer, stamps, streaks…
node .claude/dealer-ads-case-study/all.cjs demo           # leafless backdrops for the live demo
node .claude/dealer-ads-case-study/all.cjs frames         # PNG frames for the three leaf loops
```

The loops are then encoded with ffmpeg (30 fps, a 0.8 s hold on the last frame):
`ffmpeg -framerate 30 -i $SCRATCH/frames/b2a/%04d.png -vf "tpad=stop_mode=clone:stop_duration=0.8,format=yuv420p" -c:v libx264 -preset slow -crf 26 -movflags +faststart -an img/leaves-b2-a.mp4`
(`b1b` → `leaves-b1-b.mp4`, `b1b728` → `leaves-728.mp4`; frame 0036 is the poster).

- `board.cjs <outdir> <old-board.html>` — the fall review board as it stood at Version 2,
  brand text scrubbed. Get the board with
  `git show 790996d:AcrobatAnt-HNDACR-Fall-Digital/index.html > old-board.html`.
- `builder.cjs <outdir> <UNIT> <ms>` — the Fall Ad Builder (`jones/embeds/leaf-lab`) staging a
  unit's real take, paused at `ms`, brand text scrubbed. Crops for the page are
  `(250,20,2112,1520)` of the 2x shot.
- `logo_png.cjs <out.png>` — the placeholder as a PNG, used to paint over the storyboard logo.

Social frames come from `jones/media/honda-social-sq-a.mp4` at 4.0 s (emblem blurred) and 6.2 s.
The storyboard crop is `boards/hnd_300x600.jpg` → `(975,110,1400,1130)` with the logo painted
white and the placeholder pasted at (1088,250).

**Look at every new render before shipping it.** Uniform lettering and grille emblems are
in the client photography; the blur boxes above cover only the frames the page uses.
