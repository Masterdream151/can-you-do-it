# Can You Do It

A 3D carnival game. Aim, throw balls and knock every can off its stand, with real physics. It has 40 levels across five fairgrounds, then endless generated ones.

## Run it

The game is plain HTML and JavaScript, with no build step. Browsers won't load its modules from a double-clicked file, so serve the folder:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. You need an internet connection, because the 3D library, physics library and fonts load from the web.

## Controls

- Drag to aim along the dotted line, then let go to throw. Drag to the bottom of the screen to cancel.
- Settings can switch throwing to a swipe.
- On a keyboard: arrow keys aim, space throws, Escape pauses.

## Currencies

- **Tickets** are easy to earn and buy looks: balls, cans, trails and stalls.
- **Gems** are hard to earn and buy power balls and upgrades.

## Developer mode

Open settings and tap the version line at the bottom five times. It gives free tickets and gems, unlimited balls, maxed powers, a jump to any level and a full reset.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page, menus and styles |
| `main.js` | Game loop, controls, screens and saving |
| `sim.js` | Physics, throwing and power balls |
| `levels.js` | Level layouts, ball counts and the endless generator |
| `art.js` | 3D models, painted textures, fairgrounds and particles |
| `data.js` | Shop items, prices and upgrades |
| `audio.js` | Sound effects, made in code |

## Saving

Progress is kept in the browser. The version hosted on Claude also saves to the player's Claude account.

## Libraries

[Three.js](https://threejs.org) 0.160.0 and [Rapier](https://rapier.rs) 0.14.0, loaded from jsDelivr.
