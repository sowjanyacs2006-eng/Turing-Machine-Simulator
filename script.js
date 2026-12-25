/* ==========================================
   TURING MACHINE SIMULATOR
   Equal Number of Zeros and Ones
========================================== */

// DOM Elements
const input = document.getElementById("binaryInput");

const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const previousBtn = document.getElementById("previousBtn");
const nextBtn = document.getElementById("nextBtn");
const autoBtn = document.getElementById("autoBtn");
const pauseBtn = document.getElementById("pauseBtn");
const testCasesBtn = document.getElementById("testCasesBtn");

const currentStateElement =
    document.getElementById("currentState");

const stepNumberElement =
    document.getElementById("stepNumber");

const headPositionElement =
    document.getElementById("headPosition");

const transitionInfo =
    document.getElementById("transitionInfo");

const resultElement =
    document.getElementById("result");

const tapeContainer =
    document.getElementById("tapeContainer");

const inputError =
    document.getElementById("inputError");

const testCaseResults =
    document.getElementById("testCaseResults");

const transitionDiagram =
    document.getElementById("transitionDiagram");

// Turing Machine States
const STATES = {
    START: "q0",
    FIND_ONE: "q1",
    FIND_ZERO: "q2",
    RETURN: "q3",
    ACCEPT: "qf"
};

const BLANK = "B";
const MAX_STEPS = 10000;

// Simulation Variables
let history = [];
let currentIndex = 0;
let autoInterval = null;

// Create Initial Configuration
function createConfiguration(inputString) {
    const tape = [BLANK, ...inputString, BLANK];

    return {
        tape: tape,
        head: 1,
        state: STATES.START,
        step: 0,
        halted: false,
        message: "Initial configuration"
    };
}

// Get Current Tape Symbol
function getSymbol(config) {
    if (
        config.head < 0 ||
        config.head >= config.tape.length
    ) {
        return BLANK;
    }

    return config.tape[config.head];
}

// Turing Machine Transition Function
function transition(config) {
    const next = {
        tape: [...config.tape],
        head: config.head,
        state: config.state,
        step: config.step,
        halted: false,
        message: ""
    };

    const symbol = getSymbol(config);

    let write = symbol;
    let move = "S";
    let validTransition = true;

    // State q0: Find an Unmarked Symbol
    if (config.state === STATES.START) {
        if (symbol === "X" || symbol === "Y") {
            move = "R";

            next.message =
                `q0 reads ${symbol}, moves Right and remains in q0`;
        }

        else if (symbol === "0") {
            write = "X";
            move = "R";
            next.state = STATES.FIND_ONE;

            next.message =
                "q0 reads 0, writes X, moves Right and enters q1";
        }

        else if (symbol === "1") {
            write = "Y";
            move = "R";
            next.state = STATES.FIND_ZERO;

            next.message =
                "q0 reads 1, writes Y, moves Right and enters q2";
        }

        else if (symbol === BLANK) {
            next.state = STATES.ACCEPT;

            next.message =
                "q0 reads Blank and enters qf. Input Accepted!";
        }

        else {
            validTransition = false;
        }
    }

    // State q1: Search for an Unmarked 1
    else if (config.state === STATES.FIND_ONE) {
        if (
            symbol === "0" ||
            symbol === "X" ||
            symbol === "Y"
        ) {
            move = "R";

            next.message =
                `q1 reads ${symbol}, moves Right and remains in q1`;
        }

        else if (symbol === "1") {
            write = "Y";
            move = "L";
            next.state = STATES.RETURN;

            next.message =
                "q1 finds 1, writes Y, moves Left and enters q3";
        }

        else {
            validTransition = false;
        }
    }

    // State q2: Search for an Unmarked 0
    else if (config.state === STATES.FIND_ZERO) {
        if (
            symbol === "1" ||
            symbol === "X" ||
            symbol === "Y"
        ) {
            move = "R";

            next.message =
                `q2 reads ${symbol}, moves Right and remains in q2`;
        }

        else if (symbol === "0") {
            write = "X";
            move = "L";
            next.state = STATES.RETURN;

            next.message =
                "q2 finds 0, writes X, moves Left and enters q3";
        }

        else {
            validTransition = false;
        }
    }

    // State q3: Return to the Beginning
    else if (config.state === STATES.RETURN) {
        if (
            symbol === "0" ||
            symbol === "1" ||
            symbol === "X" ||
            symbol === "Y"
        ) {
            move = "L";

            next.message =
                `q3 reads ${symbol}, moves Left and remains in q3`;
        }

        else if (symbol === BLANK) {
            move = "R";
            next.state = STATES.START;

            next.message =
                "q3 reaches Blank, moves Right and returns to q0";
        }

        else {
            validTransition = false;
        }
    }

    else {
        validTransition = false;
    }

    // No Transition: Reject Input
    if (!validTransition) {
        next.halted = true;

        next.message =
            `${config.state} reads ${symbol}. ` +
            "No valid transition is defined. Input Rejected!";

        return next;
    }

    // Write Symbol
    if (
        config.head >= 0 &&
        config.head < next.tape.length
    ) {
        next.tape[config.head] = write;
    }

    // Move Tape Head
    if (move === "R") {
        next.head++;
    }

    else if (move === "L") {
        next.head--;
    }

    // Extend Tape if Required
    if (next.head < 0) {
        next.tape.unshift(BLANK);
        next.head = 0;
    }

    if (next.head >= next.tape.length) {
        next.tape.push(BLANK);
    }

    next.step++;

    return next;
}

// Start Simulation
function startSimulation() {
    resetSimulation();

    const binaryString = input.value.trim();

    if (binaryString === "") {
        inputError.textContent =
            "Please enter a binary string.";
        return;
    }

    if (!/^[01]+$/.test(binaryString)) {
        inputError.textContent =
            "Invalid input! Enter only 0 and 1.";
        return;
    }

    history = [
        createConfiguration(binaryString)
    ];

    currentIndex = 0;

    renderSimulation();
    updateControls();

    testCasesBtn.disabled = false;

    resultElement.textContent = "Simulation started.";
}

// Next Step
function nextStep() {
    if (history.length === 0) {
        return;
    }

    const current = history[currentIndex];

    if (
        current.state === STATES.ACCEPT ||
        current.halted
    ) {
        stopAutoRun();
        updateControls();
        return;
    }

    if (current.step >= MAX_STEPS) {
        stopAutoRun();
        resultElement.textContent =
            "Simulation stopped: maximum step limit reached.";
        updateControls();
        return;
    }

    // Reuse existing history after Previous
    if (currentIndex < history.length - 1) {
        currentIndex++;
    }

    else {
        history.push(transition(current));
        currentIndex++;
    }

    renderSimulation();
    updateControls();
}

// Previous Step
function previousStep() {
    stopAutoRun();

    if (currentIndex > 0) {
        currentIndex--;

        renderSimulation();
        updateControls();
    }
}

// Auto Run
function autoRun() {
    if (history.length === 0) {
        return;
    }

    const current = history[currentIndex];

    if (
        current.state === STATES.ACCEPT ||
        current.halted
    ) {
        return;
    }

    stopAutoRun();

    autoInterval = setInterval(() => {
        nextStep();
    }, 700);

    updateControls();
}

// Stop Auto Run
function stopAutoRun() {
    if (autoInterval !== null) {
        clearInterval(autoInterval);
        autoInterval = null;
    }

    pauseBtn.disabled = true;
}

// Pause Simulation
function pauseSimulation() {
    stopAutoRun();
    updateControls();
}

// Update Button Controls
function updateControls() {
    if (history.length === 0) {
        previousBtn.disabled = true;
        nextBtn.disabled = true;
        autoBtn.disabled = true;
        pauseBtn.disabled = true;
        return;
    }

    const current = history[currentIndex];

    const finished =
        current.state === STATES.ACCEPT ||
        current.halted;

    const limitReached = current.step >= MAX_STEPS;

    previousBtn.disabled = currentIndex === 0;
    nextBtn.disabled = finished || limitReached;
    autoBtn.disabled =
        finished || limitReached || autoInterval !== null;
    pauseBtn.disabled = autoInterval === null;
}

// Reset Simulation
function resetSimulation() {
    stopAutoRun();

    history = [];
    currentIndex = 0;

    currentStateElement.textContent = "-";
    stepNumberElement.textContent = "0";
    headPositionElement.textContent = "-";

    transitionInfo.textContent =
        "Start the simulation to see transitions.";

    resultElement.textContent = "Waiting for input...";
    resultElement.className = "result";

    tapeContainer.innerHTML = `
        <p class="placeholder">
            Tape will appear after starting the simulation.
        </p>
    `;

    inputError.textContent = "";

    previousBtn.disabled = true;
    nextBtn.disabled = true;
    autoBtn.disabled = true;
    pauseBtn.disabled = true;
    testCasesBtn.disabled = true;

    testCaseResults.innerHTML = `
        <tr>
            <td colspan="6">
                Enter an input and start the simulation.
            </td>
        </tr>
    `;

    updateTransitionDiagram();
}

// Render Simulation
function renderSimulation() {
    if (history.length === 0) {
        return;
    }

    const config = history[currentIndex];

    currentStateElement.textContent = config.state;
    stepNumberElement.textContent = config.step;
    headPositionElement.textContent = config.head;
    transitionInfo.textContent = config.message;

    renderTape(config);

    if (config.state === STATES.ACCEPT) {
        resultElement.textContent =
            "ACCEPTED: Number of zeros equals number of ones.";

        resultElement.className = "result accepted";

        stopAutoRun();
    }

    else if (config.halted) {
        resultElement.textContent =
            "REJECTED: Number of zeros is not equal to number of ones.";

        resultElement.className = "result rejected";

        stopAutoRun();
    }

    else {
        resultElement.textContent =
            "Machine is processing the input.";

        resultElement.className = "result";
    }

    updateTransitionDiagram();
}

// Render Tape
function renderTape(config) {
    tapeContainer.innerHTML = "";

    config.tape.forEach((symbol, index) => {
        const cell = document.createElement("div");

        cell.className = "tape-cell";
        cell.textContent = symbol;

        if (index === config.head) {
            cell.classList.add("head");
        }

        tapeContainer.appendChild(cell);
    });

    const headCell = tapeContainer.querySelector(".head");

    if (headCell) {
        const left = headCell.offsetLeft -
            tapeContainer.offsetLeft -
            tapeContainer.clientWidth / 2 +
            headCell.offsetWidth / 2;

        tapeContainer.scrollLeft = Math.max(0, left);
    }
}

// Update State Transition Diagram
function updateTransitionDiagram() {
    const states =
        transitionDiagram.querySelectorAll(".diagram-state");

    const edges =
        transitionDiagram.querySelectorAll(".diagram-edge");

    // Remove Previous State Highlighting
    states.forEach(state => {
        state.classList.remove(
            "visited",
            "active",
            "accepted"
        );
    });

    edges.forEach(edge => {
        edge.classList.remove(
            "visited",
            "current-path"
        );
    });

    if (history.length === 0) {
        return;
    }

    // Highlight Visited States
    for (let i = 0; i <= currentIndex; i++) {
        const stateName = history[i].state;

        const stateElement =
            transitionDiagram.querySelector(
                `[data-state="${stateName}"]`
            );

        if (stateElement) {
            stateElement.classList.add("visited");
        }
    }

    // Highlight Visited Transitions
    for (let i = 1; i <= currentIndex; i++) {
        const previous = history[i - 1];
        const current = history[i];

        if (current.halted) {
            continue;
        }

        const edgeName =
            `${previous.state}-${current.state}`;

        const edgeElement =
            transitionDiagram.querySelector(
                `[data-edge="${edgeName}"]`
            );

        if (edgeElement) {
            edgeElement.classList.add("visited");

            if (i === currentIndex) {
                edgeElement.classList.add("current-path");
            }
        }
    }

    // Highlight Current State
    const currentConfig = history[currentIndex];

    const currentState =
        transitionDiagram.querySelector(
            `[data-state="${currentConfig.state}"]`
        );

    if (currentState) {
        if (currentConfig.state === STATES.ACCEPT) {
            currentState.classList.add("accepted");
        }

        else {
            currentState.classList.add("active");
        }
    }
}

// Simulate Input Without Displaying Steps
function simulateInput(binaryString) {
    let config = createConfiguration(binaryString);
    let steps = 0;

    while (
        config.state !== STATES.ACCEPT &&
        !config.halted &&
        steps < MAX_STEPS
    ) {
        config = transition(config);
        steps++;
    }

    if (
        config.state !== STATES.ACCEPT &&
        !config.halted
    ) {
        return "LIMIT REACHED";
    }

    return config.state === STATES.ACCEPT
        ? "ACCEPTED"
        : "REJECTED";
}

// Generate Input-Based Test Cases
function runTestCases() {
    const binaryString = input.value.trim();

    if (!/^[01]+$/.test(binaryString)) {
        inputError.textContent =
            "Enter a valid binary string first.";
        return;
    }

    inputError.textContent = "";

    const reversed = binaryString
        .split("")
        .reverse()
        .join("");

    const candidates = [
        binaryString,
        reversed,
        binaryString + "0",
        binaryString + "1",
        binaryString + "01",
        binaryString + "10"
    ];

    const uniqueInputs = [...new Set(candidates)];

    testCaseResults.innerHTML = "";

    uniqueInputs.forEach((testInput, index) => {
        const zeroCount =
            (testInput.match(/0/g) || []).length;

        const oneCount =
            (testInput.match(/1/g) || []).length;

        const expectedResult =
            zeroCount === oneCount
                ? "ACCEPTED"
                : "REJECTED";

        const actualResult = simulateInput(testInput);

        const isPass = expectedResult === actualResult;

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>TC${String(index + 1).padStart(2, "0")}</td>
            <td>${testInput}</td>
            <td>${zeroCount}</td>
            <td>${oneCount}</td>
            <td>${expectedResult}</td>
            <td class="${isPass ? "pass" : "fail"}">
                ${actualResult}
            </td>
        `;

        testCaseResults.appendChild(row);
    });
}

// Event Listeners
startBtn.addEventListener("click", startSimulation);

resetBtn.addEventListener("click", resetSimulation);

previousBtn.addEventListener("click", previousStep);

nextBtn.addEventListener("click", nextStep);

autoBtn.addEventListener("click", autoRun);

pauseBtn.addEventListener("click", pauseSimulation);

testCasesBtn.addEventListener("click", runTestCases);

// Reset Simulation When Input Changes
input.addEventListener("input", resetSimulation);

// Initial Diagram
updateTransitionDiagram();