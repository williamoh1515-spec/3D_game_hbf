# La vie la vrai game

A 3D story game in the browser. You are a young man who has just arrived at Hamburg Hauptbahnhof.
This is the first mock-up: the square in front of the station, eleven people, one emergency, three outcomes.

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
| Objects, German words, goals, places on the map | `js/data/objects.js` |
| Time to answer, walking speed, camera, reach, size of the crowd | `js/config.js` |
| Light and colors for each evening | `MOODS` at the top of `js/world/square.js` |
| Buildings, trees, vehicles | `js/world/square.js` |
| How a person looks and moves | `js/world/person.js` |
| Things the story makes happen, such as the ambulance | `js/world/cues.js` |
| Menus and text on screen | `index.html`, `style.css`, `js/ui/hud.js` |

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

No saving, no interior of the station, and the other places on the map are only names.
three.js is used under the MIT license, see `vendor/LICENSE`.
