// The Drake Equation arithmetic: N = R* x fp x ne x fl x fi x fc x L.
// Loaded as a plain script by index.html before calc.js, so solveEquation is
// available to the page. Node reads the same file through module.exports, for
// tests/run.js. Nothing here touches the DOM.

// The seven terms of the product, in the order the equation is written.
const EQUATION_TERMS = ["R_star", "f_p", "n_e", "f_l", "f_i", "f_c", "L"];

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
    module.exports = { EQUATION_TERMS, solveEquation };
}
