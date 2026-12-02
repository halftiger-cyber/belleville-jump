# Belleville Jump

A small side-scrolling jump-and-run for iPhone (and any browser), built with [Phaser 3](https://phaser.io).
No build step: plain HTML + JavaScript modules. All art and sound are generated in code.

## Play on your PC

```
python serve.py
```

Open http://localhost:8000. Controls: arrow keys or A/D to run, Space/Up/W to jump (hold it to jump higher; press again in the air to double jump).
Add `?debug` to the URL to see the physics hitboxes.

## Play on your iPhone (same Wi-Fi)

1. Start the server as above. It prints the address to open on the iPhone.
2. On the iPhone, open Safari and go to `http://<that-ip>:8000`.
   If it doesn't load, allow Python through the Windows firewall for private networks.
3. Turn the phone sideways. Use the ◀ ▶ buttons bottom-left, and tap anywhere on the right side to jump.
4. Optional: Share → **Add to Home Screen**. It then launches fullscreen like an app.

Offline play from the Home Screen needs the game to be served over **https**. The easiest option is to
drag the project folder onto https://app.netlify.com/drop or push it to GitHub Pages.
Then open that https link on the phone and add it to the Home Screen.

## Project layout

| File | What it does |
| --- | --- |
| `index.html` | Page shell, iPhone fullscreen/no-zoom settings, "rotate your phone" overlay |
| `src/main.js` | Phaser setup (960×540, scale to fit, arcade physics) |
| `src/scenes/Boot.js` | Draws all placeholder art (hero, blobs, tiles, coins, flag) |
| `src/scenes/Title.js` | Title screen |
| `src/scenes/Game.js` | Level building, collisions, scoring, death/win |
| `src/scenes/UI.js` | Score/coins/lives HUD and touch buttons |
| `src/objects/Player.js` | Movement feel: acceleration, variable jump, coyote time, jump buffer |
| `src/objects/Enemy.js` | Patrolling blob enemy |
| `src/levels/level1.js` | The level as a text grid. Edit it to change the level |
| `sw.js`, `manifest.webmanifest`, `icons/` | Home Screen app and offline support |

When you change files and deploy, bump `CACHE` in `sw.js` so installed copies pick up the update.
