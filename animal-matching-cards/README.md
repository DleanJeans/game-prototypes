# Animal Matching Cards

The cards from `animal-racing-board/` on their own: no board, dice, movement, food or attacks. You play against one to three bots, or online with friends.

- Everyone starts with four cards from four different animals: hind limbs, front limbs, body, head.
- On your turn, take one card: the top of a face-down pile, unseen, or the top of a face-up pile. It always replaces your card for that part, and the old one goes face up on its pile.
- The first player with four cards of one animal wins. A longer game can ask for 2 or 3 animals, built one after another: after each one, its cards leave the game and the player gets four new ones. Or they are built all at the same time, each with its own four cards: the player picks a card, sees it, and then chooses which animal gets it. A finished animal is locked. Rivals' cards can stay face down until the game is over; bots then plan only with cards everybody has seen, and online each player's browser never receives the others' hidden cards.
- 16 animals, one copy of each card. The page lets you play with 6 to 16 of them, picked at random each game. Longer games need more, at least players x animals to build + 2, so the draw piles never run out. An empty pile is refilled by shuffling its face-up cards, except the top one.

Online: one player creates a room and shares its link or 4-letter code. That player's browser is the host: it runs the rules, and the others only send their picks. Players connect directly to each other with [PeerJS](https://peerjs.com) 1.5.5 (`peerjs.min.js`, MIT license), and its free public server introduces them. To use your own server, set `window.PEER_OPTIONS`. If someone drops out, a bot plays for them until they come back. If the host closes the page, the room ends.

The page is in English and Vietnamese (`text.js`). It starts in the device's language, and a button switches it.

Every animal you win with earns a badge, kept in the browser. The animals are real recordings, stored in `calls.js` with their authors and licenses, which the page lists under Sound credits. All other sounds, and the kangaroo, are made with Web Audio in `sound.js`.

Files: `core.js` (rules and bot, no drawing), `art.js` (copied from the board game), `net.js` (connections), `app.js` and `style.css` (the page), `sim.js` (`node sim.js 5000 3 12 2` plays bot games with 3 players and 12 animals, 2 to build).

Animal ids match the board game, so its speeds and abilities can be added back when racing returns.
