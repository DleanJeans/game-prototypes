# Animal Racing Movement Test

Whole animals, no mixed parts and no race. It is for settling how each animal moves and how it meets each kind of ground, before the parts get mixed in the Animal Racing Platformer.

Open `index.html`. No build step.

- Arrow keys or A and D move. Space, Up or W is the main action. Down or S is the second one.
- 1 to 8 switch animal on the spot, so the same bump can be tried by each. R restarts the section.
- The bar at the bottom jumps to a section. Crossing a whole section shows how long it took.
- Tune changes the numbers of the current animal while it moves. They are kept in the browser. "Copy my changes" gives them as text.
- "Run all eight" sends the other seven along by themselves.

| Animal | How it moves | Ground |
| --- | --- | --- |
| Cheetah | Trots, builds up to a gallop, skids when it turns | Loses its gallop on sand, mud and ice |
| Snake | A chain of joints that follows the ground. Coil and strike to jump | Climbs walls, moves easily on sand, fits through gaps |
| Goat | Steady run, kicks off walls. Bounds up a cliff from foothold to foothold, stands still on it, climbs down | Rock up to 84 degrees |
| Frog | Only hops. Hold to crouch for a long leap | Kicks through water, skips over mud |
| Eagle | Clumsy walk. Flaps, glides, dives and swoops, trading height for speed | Rises on wind |
| Elephant | Never jumps. Slow to start and stop, charges, stomps | Breaks boulders, walks on the lake bed |
| Monkey | Runs, climbs walls, swings from ring to ring | Best in the jungle |
| Penguin | Waddles, or lies down and slides | Fast on ice and under water |

`core.js` holds the movement and the course and draws nothing. All starting numbers are in `TUNE` and `BUILD` at the top. `art.js` draws the animals, `game.js` is the screen and the controls.

`node test.js` runs each animal through each section with a simple driver, prints the seconds and fails if one gets stuck. `node test.js frog` runs one.
