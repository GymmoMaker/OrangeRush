# Orange Rush

A small, browser-based supermarket platform game. Play as an employee racing through three supermarket departments, collecting items, avoiding staff and shopping carts, and taking on the manager in the freezer.

## Play

A hosted web version has not been configured yet. To play, download or clone the repository so you have all three game files, then open `index.html` in your browser.

The game is made up of three files. You can run it locally:

1. Download the repository (for example, using **Code → Download ZIP**) or clone it.
2. Keep `index.html`, `style.css`, and `game.js` together in the same folder.
3. Open `index.html` in a modern web browser — no installation, build step, or server is required.

The browser may require a keyboard or mouse interaction before it allows the game's music to play.

## Title screen

**Start**, **Instructions** and **Level select** (a testing aid). The **Menu** button returns here; progress in the current run is lost.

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
├── index.html   # Page structure
├── style.css    # Game layout and styling
├── game.js      # Gameplay, rendering, controls and audio
├── README.md    # Project documentation
├── CLAUDE.md    # Notes for the AI assistant
└── tests/       # Automatic start-up check
```

Open `index.html` in a modern browser to play. Keep `index.html`, `style.css`, and `game.js` in the same folder. No installation, build step, local server, or external runtime dependency is required.

## Development notes

- Keep the game playable by opening `index.html` directly.
- The page structure, styling, and game logic are kept in separate files. There is no separate build output.
- When changing gameplay, make focused edits to the existing implementation. Preserve existing departments, mechanics, controls, and presentation unless a change specifically calls for altering them.
- Test the main gameplay flow after changes: movement and jumping, collecting the department quota, reaching each exit, health restoration between departments, and the final boss encounter.

## Contributing

This is a personal game project. Suggestions and bug reports are welcome through GitHub Issues.
