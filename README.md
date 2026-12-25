# miracle-chess-sudoku-website

A web page with 156 extra levels in the style of Cracking the Cryptic's *Miracle Sudoku* and *Chess Sudoku* apps: 25 miracle and 131 chess puzzles, first shown on the channel or its website between 2019 and 2026. The layout and controls follow a screen recording of the Miracle Sudoku iPhone app.

This is a fan-made project. It is not connected with Studio Goya or Cracking the Cryptic. Every puzzle belongs to its setter, who is named on its rules card.

## Run it

There is nothing to build. Serve the folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

Opening `index.html` straight from disk does not work, because the page fetches `puzzles.json`.

## Deployment

Every push to `main` deploys `index.html`, `game.js`, `puzzles.json` and `hints/` to GitHub Pages through `.github/workflows/deploy.yml`, for https://sudoku.eli-white.com. It can also be started by hand from the Actions tab.

One-time setup:

1. In the repository's **Settings → Pages**, set **Source** to **GitHub Actions**. A private repository needs a paid GitHub plan for this. The site itself is public either way.
2. On the same page, enter `sudoku.eli-white.com` as the custom domain. With this kind of deployment, GitHub ignores a `CNAME` file, so the domain is only set there.
3. At the domain's DNS provider, add a `CNAME` record for `sudoku` that points to `elicwhite.github.io`.
4. When GitHub's DNS check passes, turn on **Enforce HTTPS**.

On this site, progress is kept in the browser only.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Page structure and styles |
| `game.js` | Board drawing, tools, notes, saving and hints |
| `hints/` | Worked-out hints for every puzzle, ten puzzles a file, loaded when a hint is asked for |
| `puzzles.json` | The puzzles, one per line: givens, solution, rules, clues and drawing |
| `data/` | Puzzle candidates and solver results that `puzzles.json` is made from |
| `tools/` | Scripts that find, solve and export puzzles, and the page tests |
| `work/` | Downloads and test screenshots (not in git) |

Progress is saved in the browser. When the page runs as a Claude artifact, it is also saved to the viewer's private storage there.

## What is copied from the app and what is not

Two recordings show the puzzle list, rules popup, board, tools, notes, drag selection, highlighting and hint popup, and those follow them closely. They do not show the home and settings screens, sort options, solved popup or most keyboard shortcuts, so those are original designs. All levels are unlocked from the start, and the hammer icon on the app's Puzzle #81 is left out because its meaning is unknown.

Added on top of the app:

- Entering a digit removes it from the notes in its row, column and box.
- With several cells selected, a digit is always a note: it is added where it is missing, or removed when every empty cell in the selection has it.
- A digit's button turns grey once all nine are on the grid. Tapping it still highlights that digit.
- The notes button in the header, or the F key, fills every empty cell with the digits that the placed digits still allow. It uses row, column and box, chess and non-consecutive rules, no-repeat diagonals and cages, even and odd cells, and the grid-wide rules that a few puzzles have. It ignores clues such as cage totals, thermometers, lines and dots, and patterns such as an X-wing. Cells that already have notes only lose digits, so nothing removed by hand comes back.

## Hints

As in the original, hints are numbered steps through the whole solve, with Previous and Next. Each one starts with a question or names a pattern, such as "Where can 5 go in box 2?". On top of that:

- The answer stays hidden until **Show the reasoning** is tapped.
- Each hint names its technique. Tapping the name explains it and how to spot it.
- Hints open at the first step that the grid does not show yet. Wrong digits are pointed out first, and so are cells whose notes have lost the right digit when every empty cell has notes.

Almost all hints were made by a solver, not written by hand. `tools/logic.js` looks for the simplest technique that works, from hidden singles to chains, and keeps only the steps that lead to the next digit. The hardest puzzles also need "what if" steps, which try a digit until something breaks. A few steps have no explanation, and their hint says so. `tools/words.js` writes the text. Two puzzles have rules the solver does not know, so their openings are written by hand in `tools/openings.js`: Miracle Once Again and Threes in the Corners.

## Solutions

A solver found exactly one solution for 153 puzzles. Three use the setter's own solution, which fits the rules but has not been proved to be the only one: Anti Ratio Miracle, Friendly Indexing Miracle and YYSL Knights.

## Tests

The tests need Node and Playwright with Chromium. They start their own server.

| Command | Checks |
| --- | --- |
| `node tools/func.js` | Every tool, undo, saving, hints and solving a puzzle |
| `node tools/clear.js` | The notes button, digits clearing notes, notes in several cells, and finished digits turning grey |
| `node tools/notes.js` | Filled notes on every puzzle, at several stages, always keep the right digit |
| `node tools/play.js` | The moves from the screen recording |
| `node tools/cloud.js` | Saves carrying over to a second device, using a stand-in for artifact storage |
| `node tools/hints.js popup` | The hint popup |
| `node tools/hints.js 0 1` | Following the hints to the end of every puzzle (split it with `0 4`, `1 4` and so on) |
| `python3 tools/check_hints.py 0 1` | Proves every hint from only the cells, areas and clues it rests on (needs the files from the next section) |
| `python3 tools/check_openings.py` | Proves the handwritten openings |
| `node tools/sheet.js` | Draws every board to `work/shots/` |

## Rebuild the puzzle file

This needs Python with `ortools`, and the puzzle downloads in `work/`. `tools/fetch_legacy.py` and `tools/fetch_sudokupad.py` download them, and `tools/decode.mjs` unpacks the SudokuPad ones. It expects [sudokupad-penpa-import](https://github.com/marktekfan/sudokupad-penpa-import) in `work/dl/`. The puzzle index in `data/cands.json` came from [ctc-sudokus](https://github.com/M7mdisk/ctc-sudokus).

```bash
python3 tools/export.py puzzles.json data/res1.json data/res2.json data/res3.json data/res5.json data/spf_0.json data/spf_1.json data/spf_2.json data/spf_3.json
```

To rebuild the hints, read the rules out of the solver's model, run several of the workers side by side, then join their results:

```bash
python3 tools/rules.py
```

```bash
for i in 1 2 3 4; do node tools/make_hints.js & done; wait
```

```bash
node tools/make_hints.js pack
```
