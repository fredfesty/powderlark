# Powderlark

**Play it: https://fredfesty.github.io/powderlark/**

A side-scrolling run-and-gun in 3D, with the feel of the big late-Amiga action games: large places to explore in every direction, secrets, far too much firepower, and bosses that do not fit on the screen. It is an original game, with its own story, characters, places and music.

The Damp came in off the sea, one umbrella at a time, and on Tuesday they put out the sun. Posy Squib, a firework-maker's apprentice, has a burning scarf, a brass mortar called Grumble, and an objection.

![The Harbour Master](docs/quays.jpg)
![The Long Fuse](docs/ride.jpg)
![The Sporewood](docs/sporewood.jpg)
![The Wringer](docs/wringer.jpg)

## How to play

| | Keyboard | Mouse | Gamepad |
|---|---|---|---|
| Move and aim | arrows or WASD | pointer | left stick, right stick aims |
| Jump | X, K or space | | A |
| Fire | Z or J | left button | X or right trigger |
| The Kick | C or L | right button | B or left trigger |
| Finale | V or I | | Y |
| Change fireworks | Q, U or B | | LB |
| Stand still and aim | hold shift | | hold RB |

On a phone or tablet, buttons appear when you touch the screen.

The Kick fires Grumble so hard that you fly the other way. You get two before you have to land. It also breaks cracked walls and knocks things over. The burning scarf is your health.

Six places, six bosses, three levels of difficulty, and eighteen lost afternoons hidden in jars. Music and effects have separate volumes.

## How it is made

No libraries, downloads, image files or sound files. The renderer, the models (sculpted from formulas), the music and the sounds are all code in this repository. The two fonts are open source; see `assets/fonts/LICENSE.txt`.

```
node tools/bake.mjs                 # sculpt the models (after changing tools/models)
node tools/build.mjs                # make index.html
node tools/nav.mjs quays            # can everything in a place be reached?
node tools/bot.mjs quays all 2      # a robot plays a place on every difficulty (human=1 for slow reactions)
node tools/pads.mjs                 # keys, mouse, touch, gamepad and a menu monkey in the real page
node tools/songs.mjs                # check the music
```

A push to `main` publishes the committed `index.html`.
