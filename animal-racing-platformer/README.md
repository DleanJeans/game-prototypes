# Patchwork Derby (platformer)

Prototype of the first direction for the animal racing idea: a physics-based, side-scrolling platformer race where your body parts change as you run. Every race starts you as a random animal stitched from four different species out of eight. Floating parts along the course swap in the moment you touch them, and first to the end of the course wins.

Open `index.html` in a browser. There is no build step.

| Do | Keys |
| --- | --- |
| Run | ← → or A D |
| Jump, flap, swim up | Space, ↑ or W |
| Drop through a platform, belly-slide, dive | ↓ or S |
| Use your head | X, E, Shift or Enter |
| Leave the race | Esc |

Touch screens get on-screen buttons.

## Swapping parts

- Before every stretch there is a sign and a stack of three parts. You can take one. The higher it floats, the better it suits the terrain ahead.
- Two more parts float inside each stretch, one near the ground route and one on the high route.
- The arrow on a part shows whether it would make you faster on that terrain. Rivals pick parts too, and a taken part comes back as a different one after a moment.

## How parts work

- **Head** picks your attack and which foods speed you up.
- **Body** sets size, weight and the colour of every other part, plus one perk.
- **Front and hind limbs** each push on their own patch of ground, with their own speed on grass, sand, mud, rock and ice. They also set jump, swimming and flight.

Courses are chains of seven kinds of stretch. The ground is always passable, and jumping puts you on the faster or richer high road.

## Files

- `core.js`: part stats, physics, courses, rivals. No drawing, so it also runs in Node. Tune numbers in the tables at the top.
- `art.js`: draws every animal part and food.
- `game.js`: start screen, race loop, camera, scenery, input, sound.
- `test.js`: `node test.js 40` races random animals and reports anyone who gets stuck and which parts place best.
