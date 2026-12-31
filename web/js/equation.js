// The Drake Equation arithmetic: N = R* x fp x ne x fl x fi x fc x L.
// Loaded as a plain script by index.html before calc.js, so solveEquation is
// available to the page. Node reads the same file through module.exports, for
// tests/run.js. Nothing here touches the DOM.

// The seven terms of the product, in the order the equation is written.
const EQUATION_TERMS = ["R_star", "f_p", "n_e", "f_l", "f_i", "f_c", "L"];

// The range each variable may take. Fractions run from 0 to 1.
const VARIABLE_RANGES = {
    R_star: [0, Infinity],
    f_p: [0, 1],
    n_e: [0, Infinity],
    f_l: [0, 1],
    f_i: [0, 1],
    f_c: [0, 1],
    L: [0, Infinity],
    N: [0, Infinity]
};

// The starting values, as index.html gives them.
const DEFAULT_PRESET = {
    name: "Default",
    intent: "The page's starting values.",
    values: { R_star: 1, f_p: 0.2, n_e: 1, f_l: 0.1, f_i: 0.01, f_c: 0.1, L: 1000 }
};

// Scenario presets, shown as buttons above the equation. Each sets all seven
// inputs. These are illustrative choices, not measured estimates.
const SCENARIO_PRESETS = [
    {
        // Intent: a pessimistic reading, where life and intelligence are rare
        // and signals last only a century.
        name: "Rare life",
        intent: "Pessimistic: life and intelligence are rare, signals last a century.",
        values: { R_star: 1, f_p: 0.1, n_e: 0.5, f_l: 0.01, f_i: 0.01, f_c: 0.01, L: 100 }
    },
    {
        // Intent: an optimistic reading, where most of the chain succeeds.
        name: "Common life",
        intent: "Optimistic: most steps succeed and signals last ten thousand years.",
        values: { R_star: 3, f_p: 0.5, n_e: 2, f_l: 0.5, f_i: 0.1, f_c: 0.2, L: 10000 }
    },
    {
        // Intent: the default chain, with signals lasting a million years.
        name: "Long signals",
        intent: "The default chain, with signals lasting a million years.",
        values: { R_star: 1, f_p: 0.2, n_e: 1, f_l: 0.1, f_i: 0.01, f_c: 0.1, L: 1000000 }
    }
];

// Solve for one variable from the others. `values` holds the known variables,
// including N when N is not the one being solved for.
// Returns { value, error }. error is a message for the page, or null.
function solveEquation(solveFor, values) {
    const product = EQUATION_TERMS.reduce((acc, variable) => {
        return variable === solveFor ? acc : acc * values[variable];
    }, 1);

    if (solveFor === "N") {
        return { value: product, error: null };
    }
    if (product === 0) {
        return { value: 0, error: "Cannot divide by zero. Please adjust your inputs." };
    }
    return { value: (values.N || 0) / product, error: null };
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        EQUATION_TERMS,
        VARIABLE_RANGES,
        DEFAULT_PRESET,
        SCENARIO_PRESETS,
        solveEquation
    };
}
