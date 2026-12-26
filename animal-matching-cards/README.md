# Animal Matching Cards

The cards from `animal-racing-board/` on their own: no board, dice, movement, food or attacks. You play against one to three bots.

- Everyone starts with four cards from four different animals: hind limbs, front limbs, body, head.
- On your turn, draw one face-down card and take it or keep yours, or grab the top face-up card, which swaps straight in. The card you give up goes face up on its pile.
- The first player with four cards of one animal wins.
- 12 animals, two copies of each card (96 cards). An empty pile is refilled by shuffling its face-up cards, except the top one.

Files: `core.js` (rules and bot, no drawing), `art.js` (copied from the board game), `app.js` and `style.css` (the page), `sim.js` (`node sim.js 5000 3` plays bot games).

Animal ids match the board game, so its speeds and abilities can be added back when racing returns.
