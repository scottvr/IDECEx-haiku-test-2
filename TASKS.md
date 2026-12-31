# Tasks

Unchecked boxes are work this project wants. A box is checked by the pull request that does the work, and counts once that is merged. Workers pick an available box at random. If a task depends on others, start each of those with a name in parentheses, such as `(reader)`, and give the task a line of its own that lists them, such as `Needs: reader, fixtures`. It waits until they are merged. Every other task must be workable on its own, in any order. Boxes nested in another box are the steps of one task, which one worker does from top to bottom.

Write the outcome, and how a reviewer can tell it was achieved. Leave a blank line between tasks. To reword a task somebody has already claimed, talk to them first.

Replace the example below with your own headings and boxes. Workers ignore it, because it is in a code block.

```markdown
## Parser

- [ ] Accept CRLF input. LF and CRLF fixtures should produce identical records.

- [ ] Preserve empty fields at the end of a record. A fixture with two of them reads and writes back unchanged.
```

## Calculator

- [x] (tests) Add `tests/run.js`, a test runner with no dependencies beyond Node's built-in `assert`. First move the solve arithmetic out of `web/js/calc.js` into `web/js/equation.js`, loaded by `web/index.html` before `calc.js`, and let Node import it (for example with a guarded `module.exports`). The runner must check that, with the other six variables at their defaults from `index.html`, solving for each of the seven variables from the value it computes gives the same value back within a relative error of 1e-9. It must also check that the default N is 0.02 (1 × 0.2 × 1 × 0.1 × 0.01 × 0.1 × 1000). An earlier attempt left a draft on `workq/wq-2f2358cf/at-6d994d8e`, which you may reuse, but check it against this text. `node tests/run.js` prints the result and exits 0 only when every check passes. The page must behave as before in a browser. <!-- workq:wq-78275079 -->

- [x] (presets) Add three preset scenario buttons, labelled with their names, plus a "Default" button, above the equation. Each sets all seven inputs and recalculates. Put the preset values as data in `web/js/equation.js` with a short comment on each preset's source or intent. Done when `node tests/run.js` checks that every preset has all seven values, each inside the variable's range, and the page shows the values after a click. <!-- workq:wq-c6526721 -->
  Needs: tests

- [x] (mobile) At a 375px-wide viewport the page does not scroll sideways, and every input, lock checkbox and button can be reached and used. Do this with CSS media queries only, so the desktop layout does not change. Say in the PR how you checked it. If you could not run a browser, say so and show the rules you added. <!-- workq:wq-aea266cc -->

- [x] (cleanup) `web/js/calc.js` defines `calculate()`, `startNewTrace()` and `randomizeUnlocked()` twice each, inside the same DOMContentLoaded handler, so the later definition wins and the earlier one is dead. Remove the dead copy of each, keeping the one the page runs. Where the two copies differ, keep the one that builds a proper trace object (`{ id, name, calculations }`), not `[]`. Otherwise keep the behaviour the same. Done when `grep -n "function calculate\|function startNewTrace\|function randomizeUnlocked" web/js/calc.js` finds one definition of each, and `node tests/run.js` passes. Say in the PR which copy ran for each. <!-- workq:wq-a8afbc8c -->
  Needs: tests

## Page

- [x] (load) The page runs in a browser. Right now `web/index.html` loads `web/js/calc.js` as a classic script, but `calc.js` starts with `import` statements, so the browser stops with a SyntaxError and nothing works. Make the page load and run, keeping the calculator, visualizations and traces working. Choose the smallest change that adds no dependency. If you use ES modules, say in `AGENTS.md` how to serve `web/` locally, because browsers refuse module scripts from `file://`. Say in the PR how you checked it, and in which browser. A console with no errors on load is the minimum. <!-- workq:wq-d5d4295c -->

- [x] (solve-reset) Make Reset keep the solve-for choice in step. `resetToDefaults` sets the solve-for select to N but does not change `currentSolveFor`, so the page shows N as the variable being solved while it still computes the previous one. Done when, after changing solve-for to R* and clicking Reset, the select and the editable/readonly fields both show N, and N is what is computed. <!-- workq:wq-85ae12cf -->

<!-- end of tasks -->
