const title1Tab = document.getElementById("title1");
const title2Tab = document.getElementById("title2");
const stopwatchContainer = document.querySelector(".stopwatch-container");
const timerContainer = document.querySelector(".timer-container");

const swTimeDisplay = document.getElementById("time-display");
const swStatusDisplay = document.getElementById("status-display");
const swPauseContinueBtn = document.getElementById("pauseContinueBtn");
const swPauseContinueText = document.getElementById("pauseContinueText");
const swStartStopBtn = document.getElementById("startStopBtn");
const swStartStopText = document.getElementById("startStopText");
const swResetBtn = document.getElementById("resetBtn");
const swLapBtn = document.getElementById("lap-btn");
const swLapList = document.getElementById("lapList");
const swProgressRing = document.getElementById("progress-ring");

let swStartTime = 0;
let swElapsedTime = 0;
let swIntervalId = null;
let swIsRunning = false;
let swIsPaused = false;
let swLapCount = 0;

const swRadius = swProgressRing ? parseFloat(swProgressRing.getAttribute("r")) || 45 : 45;
const swCircumference = swProgressRing?.getAttribute("stroke-dasharray")
  ? parseFloat(swProgressRing.getAttribute("stroke-dasharray")) || 2 * Math.PI * swRadius
  : 2 * Math.PI * swRadius;

if (swProgressRing) {
  swProgressRing.style.strokeDasharray = String(swCircumference);
  swProgressRing.style.strokeDashoffset = String(swCircumference);
}

function padTwo(value) {
  return String(value).padStart(2, "0");
}

function formatMs(ms) {
  const safeMs = Math.max(0, ms);
  const totalCentiseconds = Math.floor(safeMs / 10);
  const centiseconds = totalCentiseconds % 100;
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  return `${padTwo(hours)}:${padTwo(minutes)}:${padTwo(seconds)}.${padTwo(centiseconds)}`;
}

function getSwElapsedMs() {
  if (!swIsRunning) return swElapsedTime;
  return swElapsedTime + (performance.now() - swStartTime);
}

function updateSwRing(ms) {
  if (!swProgressRing) return;
  const secondsFraction = ((ms / 1000) % 60) / 60;
  const offset = swCircumference * (1 - secondsFraction);
  swProgressRing.style.strokeDashoffset = String(offset);
}

function syncSwButtons() {
  if (swPauseContinueText) {
    swPauseContinueText.textContent = swIsPaused ? "Continue" : "Pause";
  }
  if (swPauseContinueBtn) {
    swPauseContinueBtn.disabled = !swIsRunning && !swIsPaused;
  }
  if (swStartStopText) {
    swStartStopText.textContent = swIsRunning ? "Stop" : "Start";
  }
  if (swLapBtn) {
    swLapBtn.disabled = !swIsRunning;
  }
}

function renderStopwatch() {
  const current = getSwElapsedMs();
  if (swTimeDisplay) {
    swTimeDisplay.textContent = formatMs(current);
  }
  updateSwRing(current);
}

function startStopwatch() {
  if (swIsRunning) return;
  swIsRunning = true;
  swIsPaused = false;
  swStartTime = performance.now();
  if (swStatusDisplay) swStatusDisplay.textContent = "Running";
  syncSwButtons();

  clearInterval(swIntervalId);
  swIntervalId = setInterval(renderStopwatch, 10);
  renderStopwatch();
}

function stopStopwatch() {
  if (!swIsRunning) return;
  swElapsedTime += performance.now() - swStartTime;
  swIsRunning = false;
  swIsPaused = false;
  clearInterval(swIntervalId);
  swIntervalId = null;
  if (swStatusDisplay) swStatusDisplay.textContent = "Stopped";
  renderStopwatch();
  syncSwButtons();
}

function toggleSwStartStop() {
  if (swIsRunning) {
    stopStopwatch();
  } else {
    startStopwatch();
  }
}

function toggleSwPauseContinue() {
  if (swIsRunning) {
    swElapsedTime += performance.now() - swStartTime;
    swIsRunning = false;
    swIsPaused = true;
    clearInterval(swIntervalId);
    swIntervalId = null;
    if (swStatusDisplay) swStatusDisplay.textContent = "Paused";
    renderStopwatch();
    syncSwButtons();
  } else if (swIsPaused) {
    startStopwatch();
  }
}

function resetStopwatch() {
  clearInterval(swIntervalId);
  swIntervalId = null;
  swStartTime = 0;
  swElapsedTime = 0;
  swIsRunning = false;
  swIsPaused = false;
  swLapCount = 0;
  if (swLapList) swLapList.innerHTML = "";
  if (swStatusDisplay) swStatusDisplay.textContent = "Ready";
  renderStopwatch();
  syncSwButtons();
}

function recordLap() {
  if (!swIsRunning || !swLapList) return;
  swLapCount += 1;
  const li = document.createElement("li");
  li.innerHTML = `Lap ${swLapCount} <span></span><span>${formatMs(getSwElapsedMs())}</span>`;
  swLapList.prepend(li);
}

swStartStopBtn?.addEventListener("click", toggleSwStartStop);
swPauseContinueBtn?.addEventListener("click", toggleSwPauseContinue);
swResetBtn?.addEventListener("click", resetStopwatch);
swLapBtn?.addEventListener("click", recordLap);

const timerHhInput = document.getElementById("timer-hh");
const timerMmInput = document.getElementById("timer-mm");
const timerSsInput = document.getElementById("timer-ss");
const timerDisplay = document.getElementById("timer-display");
const timerStatus = document.getElementById("timer-status");
const timerPauseBtn = document.getElementById("pause-Btn");
const timerStartStopBtn = document.getElementById("startStop-Btn");
const timerResetBtn = document.getElementById("reset-Btn");
const timerRing = document.querySelector(".timer-container .ring-progress, .timer-container #progress-ring");

const DEFAULT_TIMER_MS = 5 * 60 * 1000;

const timerRadius = timerRing ? parseFloat(timerRing.getAttribute("r")) || 110 : 110;
const timerCircumference = 2 * Math.PI * timerRadius;

if (timerRing) {
  timerRing.style.strokeDasharray = String(timerCircumference);
  timerRing.style.strokeDashoffset = "0";
}

let timerInitialMs = DEFAULT_TIMER_MS;
let timerRemainingMs = DEFAULT_TIMER_MS;
let timerEndTimestamp = 0;
let timerIntervalId = null;
let isTimerRunning = false;
let isTimerPaused = false;

function clampField(inputEl, maxVal) {
  if (!inputEl) return 0;
  if (inputEl.value === "") return 0;
  let val = parseInt(inputEl.value, 10);
  if (Number.isNaN(val) || val < 0) val = 0;
  if (val > maxVal) val = maxVal;
  inputEl.value = String(val);
  return val;
}

function readTimerInputsMs() {
  const hh = clampField(timerHhInput, 99);
  const mm = clampField(timerMmInput, 59);
  const ss = clampField(timerSsInput, 59);
  return ((hh * 3600) + (mm * 60) + ss) * 1000;
}

function updateTimerRing(remaining, total) {
  if (!timerRing) return;
  const ratio = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 0;
  const offset = timerCircumference * (1 - ratio);
  timerRing.style.strokeDashoffset = String(offset);
}

function setTimerInputsLocked(locked) {
  if (timerHhInput) timerHhInput.disabled = locked;
  if (timerMmInput) timerMmInput.disabled = locked;
  if (timerSsInput) timerSsInput.disabled = locked;
}

function syncTimerButtons() {
  if (timerStartStopBtn) {
    timerStartStopBtn.textContent = isTimerRunning ? "Stop" : "Start";
  }
  if (timerPauseBtn) {
    timerPauseBtn.textContent = isTimerPaused ? "Continue" : "Pause";
    timerPauseBtn.disabled = !isTimerRunning && !isTimerPaused;
  }
}

function renderTimer() {
  if (isTimerRunning) {
    timerRemainingMs = Math.max(0, timerEndTimestamp - performance.now());
  }

  if (timerDisplay) {
    timerDisplay.textContent = formatMs(timerRemainingMs);
  }

  updateTimerRing(timerRemainingMs, timerInitialMs);

  if (isTimerRunning && timerRemainingMs <= 0) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
    isTimerRunning = false;
    isTimerPaused = false;
    timerRemainingMs = 0;
    setTimerInputsLocked(false);
    if (timerDisplay) timerDisplay.textContent = "00:00:00.00";
    if (timerStatus) timerStatus.textContent = "DONE";
    updateTimerRing(0, timerInitialMs);
    syncTimerButtons();
    setTimeout(() => {
      alert("Time is up!");
    }, 10);
  }
}

function startTimer() {
  if (isTimerRunning) return;

  if (!isTimerPaused) {
    const inputMs = readTimerInputsMs();
    timerInitialMs = inputMs > 0 ? inputMs : DEFAULT_TIMER_MS;
    timerRemainingMs = timerInitialMs;
  }

  if (timerRemainingMs <= 0) return;

  isTimerRunning = true;
  isTimerPaused = false;
  timerEndTimestamp = performance.now() + timerRemainingMs;
  setTimerInputsLocked(true);
  if (timerStatus) timerStatus.textContent = "RUNNING";
  syncTimerButtons();

  clearInterval(timerIntervalId);
  timerIntervalId = setInterval(renderTimer, 10);
  renderTimer();
}

function stopTimer() {
  clearInterval(timerIntervalId);
  timerIntervalId = null;
  isTimerRunning = false;
  isTimerPaused = false;
  timerRemainingMs = timerInitialMs;
  setTimerInputsLocked(false);
  if (timerStatus) timerStatus.textContent = "READY";
  renderTimer();
  syncTimerButtons();
}

function toggleTimerStartStop() {
  if (isTimerRunning) {
    stopTimer();
  } else {
    startTimer();
  }
}

function toggleTimerPauseContinue() {
  if (isTimerRunning) {
    timerRemainingMs = Math.max(0, timerEndTimestamp - performance.now());
    clearInterval(timerIntervalId);
    timerIntervalId = null;
    isTimerRunning = false;
    isTimerPaused = true;
    if (timerStatus) timerStatus.textContent = "PAUSED";
    renderTimer();
    syncTimerButtons();
  } else if (isTimerPaused) {
    startTimer();
  }
}

function resetTimer() {
  clearInterval(timerIntervalId);
  timerIntervalId = null;
  isTimerRunning = false;
  isTimerPaused = false;
  timerRemainingMs = timerInitialMs;
  setTimerInputsLocked(false);
  if (timerStatus) timerStatus.textContent = "READY";
  renderTimer();
  syncTimerButtons();
}

function handleTimerInputChange() {
  if (isTimerRunning) return;
  const inputMs = readTimerInputsMs();
  timerInitialMs = inputMs > 0 ? inputMs : DEFAULT_TIMER_MS;
  timerRemainingMs = timerInitialMs;
  isTimerPaused = false;
  if (timerStatus) timerStatus.textContent = "READY";
  renderTimer();
  syncTimerButtons();
}

timerHhInput?.addEventListener("input", handleTimerInputChange);
timerMmInput?.addEventListener("input", handleTimerInputChange);
timerSsInput?.addEventListener("input", handleTimerInputChange);

timerStartStopBtn?.addEventListener("click", toggleTimerStartStop);
timerPauseBtn?.addEventListener("click", toggleTimerPauseContinue);
timerResetBtn?.addEventListener("click", resetTimer);

function switchToStopwatch() {
  if (stopwatchContainer) stopwatchContainer.style.display = "";
  if (timerContainer) timerContainer.style.display = "none";
}

function switchToTimer() {
  if (stopwatchContainer) stopwatchContainer.style.display = "none";
  if (timerContainer) timerContainer.style.display = "";
}

title1Tab?.addEventListener("click", switchToStopwatch);
title2Tab?.addEventListener("click", switchToTimer);

resetStopwatch();
renderTimer();
syncTimerButtons();