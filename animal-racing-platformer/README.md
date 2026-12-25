# Patchwork Derby (platformer)

Prototype of the first direction for the animal racing idea: a physics-based, side-scrolling platformer race. Stitch an animal together from the head, body, front limbs and hind limbs of eight species, then race three patchwork rivals to the end of the course.

Open `index.html` in a browser. There is no build step.

| Do | Keys |
| --- | --- |
| Run | ← → or A D |
| Jump, flap, swim up | Space, ↑ or W |
| Drop through a platform, belly-slide, dive | ↓ or S |
| Use your head | X, E, Shift or Enter |
| Leave the race | Esc |

Touch screens get on-screen buttons.

## How parts work

- **Head** picks your attack and which foods speed you up.
- **Body** sets size, weight and the colour of every other part, plus one perk.
- **Front and hind limbs** each push on their own patch of ground, with their own speed on grass, sand, mud, rock and ice. They also set jump, swimming and flight.

Courses are chains of seven kinds of stretch. The ground is always passable, and jumping puts you on the faster or richer high road.

## Files

- `core.js`: part stats, physics, courses, rivals. No drawing, so it also runs in Node. Tune numbers in the tables at the top.
- `art.js`: draws every animal part and food.
- `game.js`: garage, race loop, camera, scenery, input, sound.
- `test.js`: `node test.js 40` races random animals and reports anyone who gets stuck and which parts place best.
