# Orange Rush — Project Context

Last updated: 2026-12-02

## Project purpose

Orange Rush is a small, browser-based 2D supermarket platform game. The player moves through three departments, collects items, avoids employees and shopping carts, and faces the manager in the freezer.

The project is developed collaboratively with ChatGPT. This file is the durable handover document between conversations; do not rely on an old conversation being available.

## Repository and source of truth

Repository: https://github.com/GymmoMaker/OrangeRush

The game is a plain static web project:
- `index.html` — page structure and references to the stylesheet and game logic
- `style.css` — layout and presentation
- `game.js` — gameplay, rendering, controls, enemies, and audio
- `README.md` — play instructions and project overview

Keep these files together. There is no build step, package manager, framework, or external runtime dependency. The game should remain playable by opening `index.html` directly in a modern browser.

**GitHub is the permanent source of truth.** Always inspect the current repository contents before making changes. Do not reconstruct or replace the game from conversation snippets, screenshots, or memory.

## Branch workflow

- `main` is the stable, approved version.
- `preview` is the experimental branch for changes that the player has not approved yet.
- Start new gameplay/UI work on `preview`, not directly on `main`.
- Make focused edits to the existing files. Preserve unrelated functionality.
- Ask the player to test the preview and collect feedback.
- Iterate on `preview` until the player approves the result.
- Only then merge the approved preview changes into `main` (prefer a pull request so the diff is reviewable).
- Never overwrite or force-push either branch as a shortcut. Keep working commits small and descriptive.

The `preview` branch was created on 2026-12-02 from `main`, whose starting commit was `73384d434f1b951c26a8fc9b40edcb02336396a6` ("Vary platform layouts and add elevated guards"). At creation, preview and main contained the same game version.

## Preview deployment

GitHub Pages is being used to provide a stable browser-playable preview URL.

A GitHub Actions workflow has been added at `.github/workflows/deploy-preview.yml` on the `preview` branch. It:
- Runs on every push to `preview`, and can also be started manually.
- Checks out the preview branch.
- Requests GitHub Pages enablement using `actions/configure-pages`.
- Publishes the repository's static files using the official Pages artifact/deploy actions.

**Deployment is not yet verified.** The workflow has just been added; its first run must succeed before treating the preview URL as available. Check the repository's Actions tab for the "Deploy preview to GitHub Pages" run. Once it succeeds, use the page_url from the deployment job as the canonical preview URL and share it with the player. Do not guess the URL.

Expected workflow:
1. Make experimental changes on `preview`.
2. Push/commit them; the workflow automatically redeploys the preview.
3. The player opens or refreshes the same preview URL and tests the game.
4. Fix issues on `preview` and redeploy.
5. Merge approved changes into `main`; keep the preview deployment separate from the stable branch.

Until Pages is working, the fallback is to download/clone the repository and open `index.html` with `style.css` and `game.js` in the same folder.

## Game design and feedback to preserve

The player prefers meaningful variety and a game that feels intentionally designed rather than repetitive.

Feedback and decisions recorded so far:
- Walking speed was judged too slow and was increased.
- The three departments should not share identical level layouts.
- Employee and shopping-cart movement should have variation rather than all moving in the same predictable way.
- The manager/boss should be a noticeably larger employee, move somewhat unpredictably, and retain a manager nametag.
- Regular employees should not produce a splash effect when defeated.
- Regular employees' defeated animation should be comical rather than morbid.
- Some employees moving unusually fast or slowly was considered welcome variety.
- Jumping was considered good in the earlier playable version; avoid changing jump feel without a reason.
- Platform placement was repetitive, so the latest committed change introduced seeded varied platform routes and occasional side platforms.
- The latest committed change also reduced the number of floor employees and added employees patrolling elevated platforms, labelled GUARD.

These are accumulated preferences, not a requirement to change all of them in every iteration. When changing a mechanic, preserve what already works unless feedback specifically targets it.

## Current game structure and mechanics

The current game has three departments:
1. Fruit & Veg
2. The Bakery
3. Deep Freeze

The game includes keyboard and on-screen movement/jump controls, pause/restart, music toggle, collectibles and department exits, health/lives, employees, shopping carts, and a manager encounter in the final department. Deep Freeze includes slippery ice; the Bakery includes a conveyor platform.

Controls:
- Move: Left/Right arrows or A/D
- Jump: Space, Up arrow, or W
- Pause/resume: P
- On-screen controls are also available
- Music can be toggled in the UI

## Testing checklist

After meaningful gameplay changes, check as much of this as the change could affect:
- Page loads without errors; canvas is visible and correctly sized (no unexpected side bars or letterboxing).
- Keyboard and on-screen controls both work.
- Movement speed, acceleration, jumping, and landing still feel right.
- Platforms are reachable and routes are not unfair or impossible.
- Employees and carts behave as intended and collisions are fair.
- Collectibles can be reached and collected.
- Department quota and exits work.
- Health is restored appropriately between departments.
- Bakery conveyor and Deep Freeze ice still work.
- The manager encounter, manager nametag, and win/lose/restart flows work.
- Music toggle, pause, and restart work.

Do not claim a change has been play-tested unless it has actually been run and checked. A successful commit is not proof that the game works.

## Collaboration rules for future ChatGPT sessions

1. Read this file and inspect the current branch, recent commits, and relevant source files before editing.
2. Confirm which branch is being changed. Experimental work belongs on `preview`.
3. Make the smallest sensible source change; avoid rewriting whole files when a focused edit is enough.
4. Explain what changed and what the player should test.
5. Deploy/update the preview and wait for player feedback before merging to `main`.
6. Update this document when a durable design decision, workflow change, or important piece of feedback is added. Do not turn it into a transcript; keep it concise and actionable.
7. When a conversation is getting long, summarize only the current task and unresolved items here so work can continue in a fresh conversation without losing the project state.
