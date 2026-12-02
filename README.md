# Orange Rush

A small, browser-based supermarket platform game. Play as an employee racing through three supermarket departments, collecting items, avoiding staff and shopping carts, and taking on the manager in the freezer.

## Play

A hosted web version has not been configured yet. To play, download `index.html` from this repository and open it in your browser.

The game is a standalone HTML file. You can also run it locally:

1. Download or clone this repository.
2. Open `index.html` in a modern web browser.
3. Start playing — no installation, build step, or server is required.

The browser may require a keyboard or mouse interaction before it allows the game's music to play.

## Controls

| Action | Keyboard | On-screen controls |
| --- | --- | --- |
| Move | Left / Right arrows or A / D | ◀ / ▶ |
| Jump | Space, Up arrow, or W | ⬆ |
| Pause / resume | P | Pause button |
| Restart after winning or losing | Enter | Restart button |

You can toggle the music with the Music button.

## Departments

- **Fruit & Veg** — collect the required items and make it to the exit.
- **The Bakery** — a new layout, different collectibles, and a conveyor platform.
- **Deep Freeze** — slippery surfaces, a final collection challenge, and a manager boss fight.

Defeat regular employees by landing on them from above. Avoid collisions with employees and shopping carts. Collect enough items to unlock each department's exit. Your health is fully restored when you advance to the next department.

## Project structure

```text
OrangeRush/
└── index.html   # Complete game: markup, styling, graphics, audio, and gameplay
```

The game currently has no external runtime dependencies, asset files, package manager, or build tooling. Its graphics are drawn on an HTML canvas, and its music and sound effects are generated with the Web Audio API.

## Development notes

- Keep the game playable by opening `index.html` directly.
- The complete game currently lives in `index.html`; there is no separate source/build output.
- When changing gameplay, make focused edits to the existing implementation. Preserve existing departments, mechanics, controls, and presentation unless a change specifically calls for altering them.
- Test the main gameplay flow after changes: movement and jumping, collecting the department quota, reaching each exit, health restoration between departments, and the final boss encounter.

## Contributing

This is a personal game project. Suggestions and bug reports are welcome through GitHub Issues.
