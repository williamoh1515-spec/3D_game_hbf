# La vie la vrai game

A 3D story game in the browser. You are a young man who has just arrived at Hamburg Hauptbahnhof.
This is the third mock-up: chapter 1 from the kiosk on the square (scenes 2 to 5) to the moment the clock stops at 00:07,
then into the station behind Milo's spirit, through the wall, to track 15 (part of scenes 6 and 8).

## Run it

You need Python or any small web server. Opening `index.html` by double click does not work,
because browsers block game files that are loaded that way.

    python3 -m http.server 8000

Then open http://localhost:8000. After you change a file, reload the page.

## Change it

| I want to change | Open |
|---|---|
| What people say, and the choices | `js/data/dialogue.js` |
| Who is on the square, their clothes and where they stand | `js/data/people.js` |
| Where Milo's spirit walks and what he calls out | `js/data/paths.js` |
| How fast he walks | `spiritSpeed` in `js/config.js` |
| Objects, German words, goals, the summary at the end | `js/data/objects.js` |
| Time to answer, walking speed, camera, reach, size of the crowd | `js/config.js` |
| How good the massage must be to save Milo | `massageNeed` and `massageTolerance` in `js/config.js` |
| What starts or avoids the fight | `crew_ask` in `js/data/dialogue.js` |
| The cardiac massage: how many presses, how fast, which thoughts | `thirty_count` in `js/data/dialogue.js` |
| Light and colors before and after midnight | `MOODS` at the top of `js/world/square.js` |
| Buildings, trees, vehicles | `js/world/square.js` |
| Shops, stairs, clock and frozen people in the walkway | `js/world/concourse.js` (`SHOPS` and `PEOPLE` at the top) |
| Platforms, the wall, track 15 | `js/world/station.js` |
| Trains | `js/world/train.js` |
| Benches, bins, machines, plants, suitcases | `js/world/props.js` |
| Small things on the square: cafés, taxis, litter | `js/world/dressing.js` |
| Who bumps into whom | `js/world/collide.js` |
| How the spirit glows, his lights, the white bird | `js/world/spirit.js` |
| Football fans, red smoke, bicycles, violin case | `js/world/night.js` |
| Where the camera stands in a conversation | `SHOTS` in `js/world/camera.js` |
| How a person looks and moves | `js/world/person.js` |
| Things the story makes happen, such as the ambulance | `js/world/cues.js` |
| Menus and text on screen | `index.html`, `style.css`, `js/ui/hud.js` |

The game has two places, `square` and `station`. A person or an object without `place` is on the square.

To add a person, copy a block in `people.js`, change it, and give it a line in `dialogue.js`.

## Check the story

    node tests/story.test.mjs

It finds links that lead nowhere, lines nobody can reach, and choices without an answer for silence.
Run it after every change to `js/data`.

## How it fits together

`main.js` starts everything and runs the loop. `core` holds the state, the mode, the clock and the input.
`story` plays conversations. `world` is everything in 3D. `ui` is everything drawn on top.
The rules we follow are in `docs/CODE_RULES.md`.

## Not there yet

No saving. Scene 1, Ama who washes the clock (6), the police station (7) and the journey (9 and 10) exist only as text.
three.js is used under the MIT license, see `vendor/LICENSE`.
