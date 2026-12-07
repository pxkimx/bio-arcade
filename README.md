# Bio Arcade

Nine arcade games where a piece of real biology is the core rule. Each game ends with a short
**The real biology** card explaining what actually happens in a cell and what the game simplified.

| # | Game | The rule borrowed from biology |
|---|---|---|
| 1 | **Ribosome Rush** | Deliver the tRNA whose anticodon pairs with the codon in the A site. Modes: base pairing, codon table, and *Recoded* (real variant genetic codes from Mycoplasma, *Candida*, *Tetrahymena* and human mitochondria). |
| 2 | **Polymerase Sprint** | Add the complementary nucleotide, proofread your mistakes, and swap in a translesion polymerase at DNA damage. |
| 3 | **Run & Tumble** | Steer a bacterium with only two moves, run or tumble, by sensing whether food is rising or falling over time. |
| 4 | **Phage Siege** | Tower defense with restriction enzymes, CRISPR-Cas (which has to learn each phage) and abortive infection, against phages that evolve escape mutants. |
| 5 | **Antibody Lock** | A shooter where an antibody only binds the epitope shape it matches, with affinity maturation, class switching and antigenic drift. |
| 6 | **Spindle Snap** | Attach every chromosome to both spindle poles, then trigger anaphase only when the checkpoint is satisfied. |
| 7 | **Hydrophobic Collapse** | Fold a protein on a lattice as it leaves the ribosome, burying hydrophobic residues together (the HP model). |
| 8 | **Slide Spotter** | Name the cell or tissue under the eyepiece in 106 real micrographs (blood and marrow smears, tissue sections; 34 types) before the countdown runs out; look-alike cells become the wrong answers as you level up. |
| 9 | **The Grant Ladder** | A 3D quiz-show studio with its own synthesized score: fifteen biology questions climb a ladder to a $1,000,000 research grant, with two safe havens, three lifelines and a walk-away option. |

The games are teaching toys, not models: speeds, numbers and odds are tuned for play.

Everything runs on your own computer; nothing is uploaded. High scores (top ten per game) are kept in
`~/Library/Application Support/Bio Arcade/scores.json`.

Play it in your browser or download the Mac app: https://paul-h-kim.com/software/bio-arcade

## Run it

```bash
python3 -m bioarcade.server          # http://localhost:8804, needs Python 3.9+ and nothing else
```

On macOS, `macos/build_app.sh` builds a double-clickable **Bio Arcade.app**. The app quits completely when you close its window.

Keys: **P** or **Esc** pauses, **Enter** starts, **M** mutes. A Light | Dark switch sits in the top bar.

## Tests

```bash
python3 -m unittest discover -s tests   # server: scores, path safety, quit-on-close
tests/smoke.sh                          # plays every game headlessly in every mode (macOS JavaScriptCore, no Node needed)
```

## Writing a game

A game is one file in `bioarcade/web/games/`, added to `index.html`, that calls `BioArcade.register({...})`:
`id`, `title`, `hue`, `tagline`, `kicker`, `controls`, optional `modes`, `howto` and `biology` (HTML), a stateless
`preview(ctx, t, 320, 150, palette)` for its cabinet card, and `create(api)` returning `{ update(dt, input), draw(ctx) }`.
Everything draws in a 960 × 600 space; see `engine.js` for the API and `games/ribosome.js` for a complete example.

## Licence

Code: MIT, see [LICENSE](LICENSE).

The micrographs in `bioarcade/web/games/spotter/img/` are not covered by the MIT licence. They come from Wikimedia Commons and each keeps its own licence (public domain/CC0, CC BY or CC BY-SA); authors, licences and source pages are listed in [CREDITS.md](bioarcade/web/games/spotter/img/CREDITS.md) and shown in the game.
