# Animal Racing Board Game

Open `index.html` in a browser. There is nothing to build or install.

One to four players, any seat can be a human or a bot. Your animal is four cards: head, body, front limbs, hind limbs. First to hold four parts of the same animal wins.

## A turn

1. Draw from one of the four piles, face-down or face-up. Take the part or keep yours.
2. Roll one die, add your speed, and move exactly that far. You only choose the way at a fork.
3. Take what the space gives: food for more steps, or another draw.

There are two of every card: 12 animals, 4 parts each, 96 cards. One racer holding a part can't lock the others out of it.

Any draw can take the top card of the face-up discard pile instead of a face-down one. Finishing a lap gives a bonus draw.

## What each part does

- **Head**: which food gives you a speed boost, plus one ability (bite, poison, ram, steal and so on).
- **Body**: size and colour. The whole animal is drawn in the body's colours.
- **Limbs**: speed, and whether you can swim, climb or cross gaps.

The river, mountain pass and canyon are shortcuts for the right limbs. Each one skips a lab, which is a free draw.

## Files

- `core.js`: all rules and numbers, no drawing. Tuning values are in `RULES` at the top, then `ANIMALS`, `LOOP` and `PATHS`.
- `art.js`: every animal part as SVG.
- `app.js`, `style.css`: the page.
- `sim.js`: bots play thousands of games to check length and balance. `node sim.js [games] [players] [line]`. Add `line` for the "Match, then finish" rule.
