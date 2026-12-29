# The wolf, the wheel and the climb

The scroll story that opens the landing page. A wolf leaves the wheel, learns to make, sell and count in three jobs, crosses a gap on four steps (problem, product, customers, runway) that AI lights, and lands on its own ground. There the four steps become the foundation of a company.

```sh
npm run hero      # the story alone, on http://127.0.0.1:4340
```

`site/src/pages/landing.mjs` puts it into the page. Everything below you can change without the rest of the site.

## Files

| File | What it does |
| --- | --- |
| `hero.html` | The texts of the story and the buttons |
| `hero.css` | Their look, and the still version |
| `hero.js` | The movement |
| `blender/climb.py` | Draws the objects: wheel, doors, bridge, summit, clouds |
| `blender/wolf.py` | Draws the wolves, frame by frame |
| `blender/sheets.sh` | Packs the frames into one picture per wolf |
| `../public/images/` | The finished pictures, `climb-*.webp` and `wolf-*.webp` |
| `../public/wolf.js` | The skeleton and the steps of the wolf |

## How it moves

- `hero.js` builds the story as a list of moves (`walk`, `leap`, `hold`). The scroll position sets the story time `t`, and `cue` names its moments. Change a height or a pause there, and the texts, the rail and the resting poses follow.
- The wolf rests at each stop (`halts`) while you read and leaps between them. `EACH` is the scroll share of one stop, `HOLD` the part of it spent resting.
- `plays` holds the small scene on the card over each stop. The buttons on top show the steps and jump to them.
- Money goes one way. Coins fly from the big wheel and from the wheels at the back to the boss, and `climb-boss-0` to `-5` show the same safe with more and more around it. One coin in a while falls into the runner's bowl.
- The climb is told once. When the wolf reaches the summit, `fold` shortens the track to one screen, so scrolling back up stops at the company. A reload tells it again.
- The reasons behind the steps are on `/how/#why`, with sources where there are any.

## Rules

- Each object has its own layer, so scrolling only moves and fades layers. Keep it that way: no filters, no layout changes and no repainting of large areas in `draw`.
- With reduced motion the scene steps between resting poses. Without JavaScript the texts are stacked. Check both.
- Check a phone width and a slow computer.

## Draw a picture again

You need [Blender](https://www.blender.org) and `cwebp`.

```sh
Blender -b -P site/hero/blender/climb.py -- <out folder> <name>
cwebp -q 82 -alpha_q 90 <out folder>/<name>.png -o site/public/images/climb-<name>.webp
```

`SIZE` in `hero.js` repeats the sizes that the script prints.

The wolves are films. `blender/wolf.py` builds one furry body on the skeleton of `wolf.js` and draws 77 frames (gallop, walk, leap, breath, blink, howl) in five coats. A run skips frames that exist, so repeat it with `BATCH=40` until all 385 are there: a longer run fills the GPU memory. Then `blender/sheets.sh <wolf frames> <objects>` makes `wolf-<coat>.webp` and the turning coin. `FILM` and `CELL` in `hero.js` repeat the order of the frames and the size of one.
