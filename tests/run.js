"use strict";

// Checks the Drake Equation arithmetic in web/js/equation.js.
// Run with: node tests/run.js
// Exits 0 only when every check passes. Uses only Node's built-in modules.

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const {
    EQUATION_TERMS,
    VARIABLE_RANGES,
    DEFAULT_PRESET,
    SCENARIO_PRESETS,
    solveEquation,
} = require("../web/js/equation.js");

const REL_TOL = 1e-9;
const DEFAULT_N = 0.02; // 1 × 0.2 × 1 × 0.1 × 0.01 × 0.1 × 1000

// Read the default inputs from web/index.html, so the checks use the values
// the page actually starts with.
const indexHtml = fs.readFileSync(path.join(__dirname, "..", "web", "index.html"), "utf8");
const defaults = {};
const inputPattern = /id="([A-Za-z_]+)_input"\s+value="([^"]*)"/g;
let match;
while ((match = inputPattern.exec(indexHtml)) !== null) {
    defaults[match[1]] = Number(match[2]);
}

let passed = 0;
let failed = 0;

function check(name, fn) {
    try {
        fn();
        passed += 1;
        console.log(`ok    ${name}`);
    } catch (err) {
        failed += 1;
        console.log(`FAIL  ${name}`);
        console.log(`      ${err.message.split("\n").join("\n      ")}`);
    }
}

function relativeError(actual, expected) {
    return Math.abs(actual - expected) / Math.abs(expected);
}

function assertClose(actual, expected, label) {
    assert.ok(
        Number.isFinite(actual) && relativeError(actual, expected) <= REL_TOL,
        `${label}: got ${actual}, expected ${expected} (relative error above ${REL_TOL})`
    );
}

check("index.html gives a default for each of the seven terms", () => {
    assert.deepStrictEqual(
        Object.keys(defaults).sort(),
        [...EQUATION_TERMS].sort(),
        `found defaults for ${Object.keys(defaults).join(", ")}`
    );
});

let computedN = NaN;

check(`default N is ${DEFAULT_N}`, () => {
    computedN = solveEquation("N", defaults).value;
    assertClose(computedN, DEFAULT_N, "N from the defaults");
});

for (const variable of EQUATION_TERMS) {
    check(`solving for ${variable} from the computed N gives its default back`, () => {
        // The other six terms at their defaults, plus the N the equation gives.
        const known = { N: computedN };
        for (const other of EQUATION_TERMS) {
            if (other !== variable) {
                known[other] = defaults[other];
            }
        }
        const { value, error } = solveEquation(variable, known);
        assert.strictEqual(error, null, `unexpected error: ${error}`);
        assertClose(value, defaults[variable], variable);
    });

    check(`solving for ${variable} from the computed N, then N again, gives the computed N back`, () => {
        const known = { N: computedN };
        for (const other of EQUATION_TERMS) {
            if (other !== variable) {
                known[other] = defaults[other];
            }
        }
        const { value } = solveEquation(variable, known);
        const { value: n, error } = solveEquation("N", { ...defaults, [variable]: value });
        assert.strictEqual(error, null, `unexpected error: ${error}`);
        assertClose(n, computedN, `N with ${variable} solved`);
    });
}

check("a zero term reports a divide-by-zero error instead of a value", () => {
    const known = { N: 0, f_p: 0, n_e: 1, f_l: 0.1, f_i: 0.01, f_c: 0.1, L: 1000 };
    const { error } = solveEquation("R_star", known);
    assert.ok(error && error.includes("Cannot divide by zero"), `error was ${error}`);
});

// Presets: the buttons above the equation set these values.
const PRESETS = [DEFAULT_PRESET, ...SCENARIO_PRESETS];

check("there are three scenario presets besides Default", () => {
    assert.strictEqual(SCENARIO_PRESETS.length, 3, `found ${SCENARIO_PRESETS.length}`);
});

check("preset names are non-empty and unique", () => {
    const names = PRESETS.map((preset) => preset.name);
    assert.ok(names.every((name) => typeof name === "string" && name.trim() !== ""), `names: ${names}`);
    assert.strictEqual(new Set(names).size, names.length, `names: ${names}`);
});

for (const preset of PRESETS) {
    check(`preset "${preset.name}" has all seven terms, each inside its range`, () => {
        assert.deepStrictEqual(
            Object.keys(preset.values).sort(),
            [...EQUATION_TERMS].sort(),
            `found ${Object.keys(preset.values).join(", ")}`
        );
        for (const variable of EQUATION_TERMS) {
            const value = preset.values[variable];
            const [min, max] = VARIABLE_RANGES[variable];
            assert.ok(
                typeof value === "number" && Number.isFinite(value) && value >= min && value <= max,
                `${variable} is ${value}, outside ${min} to ${max}`
            );
        }
    });
}

check("the Default preset matches the defaults in index.html", () => {
    for (const variable of EQUATION_TERMS) {
        assert.strictEqual(DEFAULT_PRESET.values[variable], defaults[variable], variable);
    }
});

console.log("");
console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
