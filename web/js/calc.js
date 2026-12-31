document.addEventListener("DOMContentLoaded", function () {
    const variables = ["R_star", "f_p", "n_e", "f_l", "f_i", "f_c", "L", "N"];
    const inputs = {};
    const locks = {};
    const divs = {};
    let currentSolveFor = "N"; // Initial solve-for variable
    const debouncedCalculate = debounce(calculate, 300);
    
    variables.forEach(variable => {
        inputs[variable] = document.getElementById(`${variable}_input`);
        locks[variable] = document.getElementById(`${variable}_lock`);
        divs[variable] = document.getElementById(`${variable}_div`);
        // inputs[variable].addEventListener("input", debouncedCalculate);
        inputs[variable].addEventListener("input", calculate);
        if (locks[variable]) {
            // locks[variable].addEventListener("change", debouncedCalculate);
            locks[variable].addEventListener("change", updateLockToolTip);
        }
    });

    const solveForSelect = document.getElementById("solve-for-select");
    solveForSelect.value = currentSolveFor; // Set initial value
    solveForSelect.addEventListener("change", updateSolveForVariable);

    document.getElementById('reset-button').addEventListener('click', resetToDefaults);

    // One button per preset, labelled with its name, from the data in equation.js.
    const presetContainer = document.getElementById('preset-buttons');
    [DEFAULT_PRESET, ...SCENARIO_PRESETS].forEach(preset => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = preset.name;
        button.title = preset.intent;
        button.addEventListener('click', () => applyPreset(preset));
        presetContainer.appendChild(button);
    });

    // index.html has no randomize or trace-control elements yet; add their listeners only if they exist.
    listenIfPresent('randomize-button', 'click', randomizeUnlocked);
    listenIfPresent('new-trace-button', 'click', startNewTrace);
    listenIfPresent('clear-trace-button', 'click', clearCurrentTrace);
    listenIfPresent('trace-select', 'change', (e) => switchTrace(parseInt(e.target.value)));


    function updateLockToolTip() {
        if (this.checked) {
          this.title = "Unlock this value";
        } else {
          this.title = "Lock this value";
        }  
    }

    function updateSolveForVariable() {
        const previousSolveFor = currentSolveFor;
        currentSolveFor = solveForSelect.value;
        
        // Update UI for previous solve-for variable
        divs[previousSolveFor].className = 'variable-group';
        inputs[previousSolveFor].readOnly = false;
        if (locks[previousSolveFor]) {
            locks[previousSolveFor].style.display = "inline";
        }

        // Update UI for new solve-for variable
        divs[currentSolveFor].className = 'variable-group result input';
        inputs[currentSolveFor].readOnly = true;
        if (locks[currentSolveFor]) {
            locks[currentSolveFor].style.display = "none";
            locks[currentSolveFor].checked = false;
        }

        calculate();
    }

    function validateInput(variable, value) {
        const [min, max] = VARIABLE_RANGES[variable];
        return value >= min && value <= max;
    }

    let calculationHistory = {
       traces: [
            {
                id: 1,
                name: "Trace 1",
                calculations: [
                    {
                        timestamp: Date.now(),
                        R_star: 1,
                        f_p: 0.2,
                        n_e: 1,
                        f_l: 0.1,
                        f_i: 0.01,
                        f_c: 0.1,
                        L: 1000,
                        N: 2
                    }
                    // ... more calculations
                ]
            }
            // ... more traces
        ],
        currentTraceIndex: 0
    };

    const maxTraces = 5;

    function ensureTraceExists() {
        if (calculationHistory.traces.length === 0) {
            calculationHistory.traces.push({
                id: 1,
                name: "Trace 1",
                calculations: []
            });
            calculationHistory.currentTraceIndex = 0;
        }
    }
    
    function addCalculationToCurrentTrace(calculationResult) {
        ensureTraceExists();
        calculationHistory.traces[calculationHistory.currentTraceIndex].calculations.push(calculationResult);
    }
    
    function calculate() {
        const values = {};
        let isValid = true;
    
        variables.forEach(variable => {
            if (variable !== currentSolveFor && !inputs[variable].readOnly) {
                const value = parseFloat(inputs[variable].value) || 0;
                if (validateInput(variable, value)) {
                    values[variable] = value;
                } else {
                    isValid = false;
                    showError(`Invalid input for ${variable}. Please enter a valid value.`);
                }
            }
        });
    
        if (isValid) {
            const { value: result, error } = solveEquation(currentSolveFor, values);
            if (error) {
                showError(error);
            }
            inputs[currentSolveFor].value = result.toFixed(4);
            
            // Capture the calculation result
            const calculationResult = { 
                timestamp: Date.now(),
                ...values, 
                [currentSolveFor]: result 
            };
            addCalculationToCurrentTrace(calculationResult);
            
            // Update visualizations
            updateVisualizations();
        }
    }
    
    function randomizeUnlocked() {
        variables.forEach(variable => {
            if (variable !== currentSolveFor && !locks[variable].checked) {
                inputs[variable].value = getRandomValue(variable);
            }
        });
        calculate();
    }
    
    function startNewTrace() {
        const newTraceId = calculationHistory.traces.length + 1;
        calculationHistory.traces.push({
            id: newTraceId,
            name: `Trace ${newTraceId}`,
            calculations: []
        });
        calculationHistory.currentTraceIndex = calculationHistory.traces.length - 1;
        updateTraceSelector();
    }
    
    function updateTraceSelector() {
        const traceSelect = document.getElementById('trace-select');
        if (!traceSelect) return;
        traceSelect.innerHTML = '';
        calculationHistory.traces.forEach((trace, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = trace.name;
            traceSelect.appendChild(option);
        });
        traceSelect.value = calculationHistory.currentTraceIndex;
    }
    
    function updateVisualizations() {
        const currentTrace = calculationHistory.traces[calculationHistory.currentTraceIndex];
       
        createOrUpdateComparativeBarChart(processDataForBarChart(currentTrace));
        createOrUpdateVariableRelationshipGraph(processDataForRelationshipGraph(currentTrace));
        createOrUpdateProbabilityDistributionCurve(processDataForDistributionCurve(currentTrace));
        createOrUpdateGalaxyDensityHeatmap(processDataForHeatmap(currentTrace));
    }


    function calculate() {
        const values = {};
        let isValid = true;

        variables.forEach(variable => {
            if (variable !== currentSolveFor && !inputs[variable].readOnly) {
                const value = parseFloat(inputs[variable].value) || 0;
                if (validateInput(variable, value)) {
                    values[variable] = value;
                } else {
                    isValid = false;
                    showError(`Invalid input for ${variable}. Please enter a valid value.`);
                }
            }
        });
    
        if (isValid) {
            const { value: result, error } = solveEquation(currentSolveFor, values);
            if (error) {
                showError(error);
            }
            inputs[currentSolveFor].value = result.toFixed(4);
            
            // Capture the calculation result
            const calculationResult = { 
                timestamp: Date.now(),
                ...values, 
                [currentSolveFor]: result 
            };
            calculationHistory.traces[calculationHistory.currentTraceIndex].calculations.push(calculationResult);
        
           // Update visualizations
            updateVisualizations();
        }
    }

    // Sets the seven terms from a preset and recalculates. The solved-for
    // input is read-only, so it is recomputed rather than taken from the preset.
    function applyPreset(preset) {
        EQUATION_TERMS.forEach(variable => {
            inputs[variable].value = preset.values[variable];
        });
        calculate();
    }

    function resetToDefaults() {
        const defaults = {
            R_star: 1, f_p: 0.2, n_e: 1, f_l: 0.1, f_i: 0.01, f_c: 0.1, L: 1000
        };
        // Put the solve-for choice back to N through the same path the select uses,
        // so the fields show N and calculate() solves for N.
        if (currentSolveFor !== "N") {
            solveForSelect.value = "N";
            updateSolveForVariable();
        }
        variables.forEach(v => {
            inputs[v].value = defaults[v];
            locks[v].checked = false;
        });
        calculationHistory = {
            traces: [{ id: 1, name: "Trace 1", calculations: [] }],
            currentTraceIndex: 0
        };
        calculate();
        updateVisualizations();
    }

    function showMessage(message, isError = false) {
        const messageContainer = document.getElementById("message-container");
        messageContainer.textContent = message;
        messageContainer.className = isError ? "error" : "success";
    }

    function randomizeUnlocked() {
        variables.forEach(variable => {
            if (variable !== currentSolveFor && !locks[variable].checked) {
                inputs[variable].value = getRandomValue(variable);
            }
        });
    calculate();
    }

    function switchTrace(index) {
        if (index >= 0 && index < calculationHistory.traces.length) {
            calculationHistory.currentTraceIndex = index;
            clearAllCharts();
            updateVisualizations();
        }
    }

    function initializeTraceManagement() {
        ensureTraceExists();
        updateTraceSelector();
    }

    function clearCurrentTrace() {
        calculationHistory.traces[calculationHistory.currentTraceIndex] = {
            id: calculationHistory.traces[calculationHistory.currentTraceIndex].id,
            name: calculationHistory.traces[calculationHistory.currentTraceIndex].name,
            calculations: []
        };
        clearAllCharts();
        updateVisualizations();
    }

    function startNewTrace() {
        if (calculationHistory.traces.length < maxTraces) {
            calculationHistory.traces.push([]);
            calculationHistory.currentTraceIndex = calculationHistory.traces.length - 1;
        } else {
            showMessage("Maximum number of traces reached. Please clear a trace to start a new one.");
        }
    }

    // Initialize the interface
    initializeTraceManagement();
    updateSolveForVariable();
});



function listenIfPresent(id, event, handler) {
    const element = document.getElementById(id);
    if (element) element.addEventListener(event, handler);
}

function showError(message) {
    const errorElement = document.getElementById('error-message') || document.getElementById('message-container');
    if (!errorElement) return;
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    setTimeout(() => {
        errorElement.style.display = 'none';
    }, 5000);
}

// Data processing functions for each visualization
function processDataForBarChart(trace) {
    const latestResult = trace.calculations[trace.calculations.length - 1];
    return {
        labels: Object.keys(latestResult).filter(key => key !== 'timestamp'),
        values: Object.values(latestResult).filter((_, index) => Object.keys(latestResult)[index] !== 'timestamp')
    };
}

function processDataForRelationshipGraph(trace) {
    // Let's create a graph showing the relationship between R* and N
    return {
        xValues: trace.calculations.map(calc => calc.R_star),
        yValues: trace.calculations.map(calc => calc.N),
        xLabel: 'R* (Rate of star formation)',
        yLabel: 'N (Number of detectable civilizations)'
    };
}

function processDataForDistributionCurve(trace) {
    // Let's create a distribution of N values
    const nValues = trace.calculations.map(calc => calc.N);
    const min = Math.min(...nValues);
    const max = Math.max(...nValues);
    const range = max - min;
    const bucketSize = range / 10; // Divide into 10 buckets

    const distribution = Array(10).fill(0);
    nValues.forEach(n => {
        const bucketIndex = Math.min(Math.floor((n - min) / bucketSize), 9);
        distribution[bucketIndex]++;
    });

    return {
        xValues: Array(10).fill(0).map((_, i) => min + (i + 0.5) * bucketSize),
        yValues: distribution,
        label: 'Distribution of N',
        xLabel: 'N (Number of detectable civilizations)'
    };
}

function processDataForHeatmap(trace) {
    // Let's create a heatmap showing the relationship between f_i and f_c
    const gridSize = 10;
    const heatmapData = Array(gridSize).fill().map(() => Array(gridSize).fill(0));

    trace.calculations.forEach(calc => {
        const xIndex = Math.min(Math.floor(calc.f_i * gridSize), gridSize - 1);
        const yIndex = Math.min(Math.floor(calc.f_c * gridSize), gridSize - 1);
        heatmapData[yIndex][xIndex]++;
    });

    return {
        densityValues: heatmapData
    };
}

function getRandomValue(variable) {
    // Define reasonable ranges for each variable
    const ranges = {
        R_star: [1, 10],
        f_p: [0.1, 1],
        n_e: [0.1, 5],
        f_l: [0.01, 1],
        f_i: [0.01, 1],
        f_c: [0.01, 1],
        L: [100, 10000],
        N: [1, 1000000]
    };
    const [min, max] = ranges[variable];
    return (Math.random() * (max - min) + min).toFixed(4);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
