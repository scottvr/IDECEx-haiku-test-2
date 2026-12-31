# Agent instructions

This is a static web app: `web/index.html`, `web/js/calc.js`, `web/js/visualizations.js` and `web/styles/main.css`. There is no build step and no package dependency, and none may be added without the owner's approval.

## Running

- Open `web/index.html` in a browser to check the UI. Serve `web/` locally if a feature needs it.
- Tests: `node tests/run.js`, once it exists (see the test task in `TASKS.md`). Node is a development tool only; the app must not depend on it.

## Conventions

- Plain JavaScript, ES2015 or later, in the style already used in `web/js/`. Do not add a framework or a bundler.
- Keep changes small and limited to the task. Do not reformat files you are not changing.
- Do not edit another task's box in `TASKS.md`. A worker changes only its own task's box, steps and ID.
- The model in the README is the Drake Equation: N = R* × fp × ne × fl × fi × fc × L. Solving for any variable must keep the other equation terms consistent.
