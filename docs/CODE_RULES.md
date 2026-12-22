# Code rules for the game

Twelve rules for a small 3D story game that grows one demo at a time.
Each rule says what to do, why, and how to check it. "Source" is where the
advice comes from. "Our choice" marks what we decided for this project.

If a rule slows down a demo without protecting anything, change the rule here.

## Folder structure

```
game/
  index.html        the page that starts the game
  README.md         how to run it, and where to change things
  docs/             these rules
  js/
    main.js         starts everything and runs the loop, nothing else
    config.js       numbers to tune: speeds, distances, timer lengths, colors
    core/           state, saving, input, events. Knows nothing about Hamburg
    world/          3D things: station, characters, light, camera
    story/          runs dialogue: conditions, effects, next line
    ui/             what is drawn over the 3D view: dialogue box, choices, prompts
    data/           the content: places, people, objects, dialogue
    sound.js        all sound, made in the browser
  vendor/           three.js 0.180, copied in so the game needs no install
  tests/            checks that run without opening the game
```

Dependencies go one way. `data` imports nothing. `core` and `story` never import
`world` or `ui`, so the story can be tested without any 3D.
Create a folder when its first file exists, not before.

## Every demo

**1. The game always runs.**
Work in small steps and finish each one in a playable state. Never hand over a
demo that was not started and played.
*Check:* start it, walk, examine one object, finish one conversation, no red
errors in the browser console.
*Source:* John Romero's id Software principles [1].

**2. Build only what this demo needs.**
No system "for later". Add a general solution when a second or third real case
needs it. Upgradable means easy to change, not full of unused options.
*Check:* every function and setting is used by something in the current demo.
*Source:* Romero [1], Robert Nystrom [2].

**3. Something missing never stops the game.**
A missing model becomes a plain box, a missing sound is silence, a missing
dialogue line shows its id. Log a clear warning that names the missing thing.
*Check:* rename one asset. The game still starts and the console names it.
*Source:* Romero, on giving defaults when loading fails [1].

## Structure

**4. Content is data, code is the machine.**
People, objects, places and dialogue live in `js/data/`. Adding a beggar or a
football fan with a conversation should mean adding data, not editing the engine.
*Check:* no dialogue text and no character names outside `data/`.
*Source:* the dialogue graph in [3]; the ink scripts used for Esoteric Ebb [4].

**5. One file, one job.**
You should be able to change one part without holding the whole game in your
head. Split a file when it does two jobs, not because it reached some length.
*Check:* you can describe the file in one sentence without "and".
*Source:* Nystrom [2]. Carmack also rejects "short for its own sake" [5].

**6. One place holds the story's state.**
Player name, choices made, relationships and flags live in one plain state object.
It changes only through a few functions, such as `setFlag()`. It never holds
3D objects, so it can be saved and printed.
*Check:* `JSON.stringify(state)` works and shows everything the story remembers.
*Source:* Carmack: most bugs come from not knowing the real state [5]. The single
object is our choice.

**7. The game is always in one named mode.**
For example `explore`, `dialogue`, `paused`. The mode decides what input does.
Do not scatter flags such as `isTalking` and `canMove`, which can contradict each other.
*Check:* one variable answers "what is the player doing now?"
*Source:* our choice, following the well-known state pattern.

## Safe code

**8. Decide in pure functions, act somewhere else.**
"Which choices are available?" takes the state and returns a list. It does not
touch the screen or change anything. Use `const` by default, and `let` only for
values that really change, such as counters.
*Check:* story functions run in a test without a browser.
*Source:* Carmack on pure functions [6] and on X about never reassigning variables [7].

**9. Movement depends on time, not on frames.**
Multiply movement by the seconds since the last frame, and cap that value (0.1 s is
a good start) so a frozen tab does not throw the player through a wall. Choice
timers use the same clock and stop when the game is paused. Move to a fixed step
only if we add real physics.
*Check:* switch tabs for ten seconds and come back. Nothing jumps, no timer has expired.
*Source:* the cap comes from Glenn Fiedler [8]; 0.1 s and the simpler loop are our choice.

**10. Clean up when leaving a place.**
three.js does not free geometries, materials and textures by itself. Each place
tracks what it creates and has one `dispose()` that frees it all. This matters
because the Hauptbahnhof is a hub the player returns to many times.
*Check:* leave and re-enter a place five times. `renderer.info.memory` stays level.
*Source:* the three.js manual [9].

## Story

**11. Dialogue is checked by a program, not only by playing.**
Every line has a unique, permanent id. Conditions and effects are simple data,
such as `{ "flag": "helped_yanis", "is": true }`, never code inside a text string.
A small test verifies that every link leads somewhere, every scene can be reached,
every flag that is read is set somewhere, and every timed choice says what
silence does.
*Check:* the test passes before every demo.
*Source:* [3] for ids, link rules and fallbacks. The developer of Esoteric Ebb relied on playtesting
and says he should have invested more in technical solutions for broken logic [4].

**12. Every important choice leaves a visible trace, and saves carry a version.**
If the game remembers a choice, someone or something shows it later. Saves
contain the story state and a version number, so an old save is converted or
politely refused, never a crash.
*Check:* for each remembered flag, point to the place where the player notices it.
*Source:* [4] for visible feedback. The save version is our choice.

## Working on the code

- Names say what a thing is: `openDialogue`, not `handleStuff`.
- Comments explain why, not what.
- When a bug is fixed, add a small test if it was in the story or state code.
- Use the browser debugger, not only `console.log`. Carmack argues that it shows
  what reading alone won't [10].
- Leave out for now: an entity component system, a custom engine, multiplayer
  support, performance tricks without a measurement. A small game does not need them.

## Sources

Read in full or in summary on 2026-12-22, except [10], seen only as a search result.

1. John Romero's principles: https://www.gamedeveloper.com/design/programming-principles-from-the-early-days-of-id-software
2. Robert Nystrom, Game Programming Patterns: https://gameprogrammingpatterns.com/architecture-performance-and-games.html
3. The Poor Man's Dialogue Tree: https://gamedeveloper.com/programming/the-poor-man-s-dialogue-tree
4. Christoffer Bodegård on Esoteric Ebb: https://unity.com/blog/interactive-writing-challenges-for-nonlinear-rpg-design
5. John Carmack on inlined code: https://cbarrete.com/carmack.html
6. John Carmack on functional programming: https://www.gamedeveloper.com/programming/in-depth-functional-programming-in-c-
7. John Carmack on X, 29 October 2025: https://x.com/ID_AA_Carmack/status/1983593511703474196
8. Glenn Fiedler, Fix Your Timestep: https://gafferongames.com/post/fix_your_timestep/
9. three.js manual, cleanup: https://threejs.org/manual/en/cleanup.html
10. John Carmack on X, on debuggers: https://x.com/ID_AA_Carmack/status/745638167068319744
