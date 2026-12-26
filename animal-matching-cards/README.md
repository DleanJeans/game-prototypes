# Animal Matching Cards

The cards from `animal-racing-board/` on their own: no board, dice, movement, food or attacks. You play against one to three bots.

- Everyone starts with four cards from four different animals: hind limbs, front limbs, body, head.
- On your turn, take one card: the top of a face-down pile, unseen, or the top of a face-up pile. It always replaces your card for that part, and the old one goes face up on its pile.
- The first player with four cards of one animal wins.
- 16 animals, one copy of each card. The page lets you play with 6 to 16 of them, picked at random each game. An empty pile is refilled by shuffling its face-up cards, except the top one.

Files: `core.js` (rules and bot, no drawing), `art.js` (copied from the board game), `app.js` and `style.css` (the page), `sim.js` (`node sim.js 5000 3 12` plays bot games with 3 players and 12 animals).

Animal ids match the board game, so its speeds and abilities can be added back when racing returns.
