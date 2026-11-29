// Target the header buttons directly
const stopwatchBtn = document.querySelector('#title1 .btn') || document.querySelectorAll('.header .btn')[0];
const timerBtn = document.querySelector('#title2 .btn') || document.querySelectorAll('.header .btn')[1];

// Target the main view containers
const stopwatchContainer = document.querySelector('.stopwatch-container');
const timerContainer = document.querySelector('.timer-container');

// Stopwatch Tab Click
stopwatchBtn.addEventListener('click', () => {
    stopwatchBtn.classList.add('active');
    timerBtn.classList.remove('active');

    stopwatchContainer.style.display = 'flex';
    timerContainer.style.display = 'none';
});

// Timer Tab Click
timerBtn.addEventListener('click', () => {
    timerBtn.classList.add('active');
    stopwatchBtn.classList.remove('active');

    timerContainer.style.display = 'flex';
    stopwatchContainer.style.display = 'none';
});

const circle = document.querySelector('.ring-progress');
const radius = circle.r.baseVal.value;
const circumference = 2 * Math.PI * radius;


circle.style.strokeDasharray = `${circumference}`;
circle.style.strokeDashoffset = 0;

let totalTimeInSeconds = 300; 
let timeRemaining = totalTimeInSeconds;

function updateTimerProgress(remainingTime, totalDuration) {
  // Compute percentage remaining (1.0 -> 0.0)
  const fraction = remainingTime / totalDuration;
  
  // Calculate offset (0 = full circle, total circumference = empty circle)
  const offset = circumference - (fraction * circumference);
  circle.style.strokeDashoffset = offset;
}
const timeDisplay = document.getElementById("time-display");
const statusDisplay = document.getElementById("status-display");
const pauseContinueBtn = document.getElementById("pauseContinueBtn");
const pauseContinueText = document.getElementById("pauseContinueText");
const startStopBtn = document.getElementById("startStopBtn");
const startStopText = document.getElementById("startStopText");
const resetBtn = document.getElementById("resetBtn");
const lapBtn = document.getElementById("lap-btn");
const lapList = document.getElementById("lapList");
const progressRing = document.getElementById("progress-ring");

let startTime = 0;
let elapsedTime = 0;
let intervalId = null;
let isRunning = false;
let isPaused = false;
let lapCount = 0;

const ringCircumference = 282.74;

function pad(num) {
  return String(num).padStart(2, "0");
}

function formatTime(ms) {
  const totalCentiseconds = Math.floor(Math.max(0, ms) / 10);
  const centiseconds = totalCentiseconds % 100;
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`;
}

function getElapsed() {
  if (!isRunning) return elapsedTime;
  return elapsedTime + (performance.now() - startTime);
}

function updateRing(ms) {
  if (!progressRing) return;
  const secondsProgress = ((ms / 1000) % 60) / 60;
  const offset = ringCircumference * (1 - secondsProgress);
  progressRing.style.strokeDashoffset = offset;
}

function updateUI() {
  const current = getElapsed();
  if (timeDisplay) timeDisplay.textContent = formatTime(current);
  updateRing(current);

  if (pauseContinueText) {
    pauseContinueText.textContent = isPaused ? "Continue" : "Pause";
  }
  if (pauseContinueBtn) {
    pauseContinueBtn.disabled = !isRunning && !isPaused;
  }

  if (startStopText) {
    startStopText.textContent = isRunning ? "Stop" : "Start";
  }

  if (lapBtn) {
    lapBtn.disabled = !isRunning;
  }
}

function startStopwatch() {
  if (isRunning) return;
  isRunning = true;
  isPaused = false;
  startTime = performance.now();
  if (statusDisplay) statusDisplay.textContent = "Running";
  clearInterval(intervalId);
  intervalId = setInterval(updateUI, 10);
  updateUI();
}

function stopStopwatch() {
  if (!isRunning) return;
  elapsedTime += performance.now() - startTime;
  isRunning = false;
  isPaused = false;
  clearInterval(intervalId);
  intervalId = null;
  if (statusDisplay) statusDisplay.textContent = "Stopped";
  updateUI();
}

function toggleStartStop() {
  if (isRunning) {
    stopStopwatch();
  } else {
    startStopwatch();
  }
}

function togglePauseContinue() {
  if (isRunning) {
    elapsedTime += performance.now() - startTime;
    isRunning = false;
    isPaused = true;
    clearInterval(intervalId);
    intervalId = null;
    if (statusDisplay) statusDisplay.textContent = "Paused";
    updateUI();
  } else if (isPaused) {
    startStopwatch();
  }
}

function resetStopwatch() {
  clearInterval(intervalId);
  intervalId = null;
  startTime = 0;
  elapsedTime = 0;
  isRunning = false;
  isPaused = false;
  lapCount = 0;
  if (lapList) lapList.innerHTML = "";
  if (statusDisplay) statusDisplay.textContent = "Ready";
  updateUI();
}

function recordLap() {
  if (!isRunning || !lapList) return;
  lapCount += 1;
  const li = document.createElement("li");
  li.innerHTML = `Lap ${lapCount} <span></span><span>${formatTime(getElapsed())}</span>`;
  lapList.prepend(li);
}

startStopBtn?.addEventListener("click", toggleStartStop);
pauseContinueBtn?.addEventListener("click", togglePauseContinue);
resetBtn?.addEventListener("click", resetStopwatch);
lapBtn?.addEventListener("click", recordLap);

resetStopwatch();

const timerHhinput = document.getElementById("timer-hh");
const timerMminput = document.getElementById("timer-mm");
const timerSsinput = document.getElementById("timer-ss");
const timerDisplay = document.getElementById("timer-display");
const timerStatus = document.getElementById("timer-status");
const pauseBtn = document.getElementById("pauseStop-Btn");
const startstopBtn = document.getElementById("startStop-Btn");
const resetBtnTimer = document.getElementById("reset-Btn");
const timerCircle = document.getElementById("timer-ring-progress");


const DEFAULT_TIMER_MS = 5*60*1000; // 5 minutes in milliseconds
const circleRadius = timerCircle ? parseFloat(timerCircle.getAttribute('r')) || 110 : 110;
const circleCircumference = 2 * Math.PI * circleRadius;
if (timerCircle) {
  timerCircle.style.strokeDasharray = `${circleCircumference}`;
  timerCircle.style.strokeDashoffset = 0;
}


let intialTimerDuration = DEFAULT_TIMER_MS;
let timerRemainingTime = intialTimerDuration;
let endTimestamp = 0;
let timerIntervalId = null;
let isTimerRunning = false;
let isTimerPaused = false;

function padTimer(num) {
  return String(num).padStart(2, "0");
}

function clampInputField(inputEl, maxVal){
 if (!inputEl) return 0;
 if (inputEl.value === "") return 0;
 let val = parseInt(inputEl.value, 10);
 if (isNaN(val) || val < 0) val = 0;
 if (val > maxVal) val = maxVal;
 inputEl.value = padTimer(val);
 return val;
}
function getInputDurationMs() {
    const hours = clampInputField(timerHhinput, 99);
    const minutes = clampInputField(timerMminput, 59);
    const seconds = clampInputField(timerSsinput, 59);
    return (hours * 3600 + minutes * 60 + seconds) * 1000;
}

function formatTimerDisplay(ms) {
    const safeMs = Math.max(0, ms);
    const totalCentiseconds = Math.floor(safeMs / 10);
    const centiseconds = totalCentiseconds % 100;
    const totalSeconds = Math.floor(totalCentiseconds / 100);
    const seconds = totalSeconds % 60;
    const totalMinutes = Math.floor(totalSeconds / 60);
    const minutes = totalMinutes % 60;
    const hours = Math.floor(totalMinutes / 60);
    return `${padTimer(hours)}:${padTimer(minutes)}:${padTimer(seconds)}.${padTimer(centiseconds)}`;
}

function updateTimerCircle(currentRemaining, totalDuration) {
    if (!timerCircle) return;
    const ratio = totalDuration > 0 ?Math.max(0, Math.min(1, currentRemaining / totalDuration)) : 0;
 const offset = circleCircumference * (1 - ratio);
    timerCircle.style.strokeDashoffset = String(offset);
}

function setInputsDisabled(disabled) {
    if (timerHhinput) timerHhinput.disabled = disabled;
    if (timerMminput) timerMminput.disabled = disabled;
    if (timerSsinput) timerSsinput.disabled = disabled;
}

function syncTimerButtons() {
if (startstopBtn) {
    startstopBtn.textContent = isTimerRunning ? "Stop" : "Start";
  }
  if (pauseBtn) {
    pauseBtn.textContent = isTimerPaused ? "continue" : "Pause";
    pauseBtn.disabled = !isTimerRunning && !isTimerPaused;
  }
}


function renderTimer() {
    if (isTimerRunning) {
        remainingMs = Math.max(0, endTimestamp - performance.now());

    }

    if (timerDisplay){
        timerDisplay.textContent = formatTimerDisplay(remainingMs);

    }

    updateTimerCircle(remainingMs, initialDurationMs);

    if (isTimerRunning && remainingMs <= 0){

        clearInterval(timerIntervalId);
        timerIntervalId = null;
        isTimerRunning = false;
        isTimerPaused =false;
        remainingMs = 0;
        setInputsDisabled(false);
        if (timerDisplay) timerDisplay.textContent = "00:00:00.00";
        if (timerStatus) timerStatus.textContent ="Done";
        updateTimerCircle(0, initialDurationMs);
        syncTimerButtons();
        setTimeout(() => {
            alert("Time is Up!");
        }, 10);
    }
}


function startCountdown(){
    if (isTimerRunning) return;

    if (!isTimerPaused) {
        const inputMs = getInputDurationMs();
        initialDurationMs = inputMs > 0 ? inputMs : DEFAULT_TIMER_MS;
        remainingMs = intialDurationMs;
    
    }

    if (remainingMs <= 0) return;
    isTimerRunning = true;
    isTimerPaused = false;
    endTimestamp = performance.now()+ remainingMs;
    setInputsDisabled(true);
        if(timerStatus) timerStatus.textContent = "Running";
        syncTimerButtons();

    clearInterval(timerIntervalId);
    timerIntervalId = setInterval(renderTimer, 10);
    renderTimer();
}

function stopCountdown() {
  clearInterval(timerIntervalId);
  timerIntervalId = null;
  isTimerRunning = false;
  isTimerPaused = false;
  remainingMs = initialDurationMs;
  setInputsDisabled(false);
  if (timerStatus) timerStatus.textContent = "READY";
  renderTimer();
  syncTimerButtons();
}

function toggleTimerStartStop() {
  if (isTimerRunning) {
    stopCountdown();
  } else {
    startCountdown();
  }
}

function toggleTimerPauseContinue() {
  if (isTimerRunning) {
    remainingMs = Math.max(0, endTimestamp - performance.now());
    clearInterval(timerIntervalId);
    timerIntervalId = null;
    isTimerRunning = false;
    isTimerPaused = true;
    if (timerStatus) timerStatus.textContent = "PAUSED";
    renderTimer();
    syncTimerButtons();
  } else if (isTimerPaused) {
    startCountdown();
  }
}

function resetCountdown() {
  clearInterval(timerIntervalId);
  timerIntervalId = null;
  isTimerRunning = false;
  isTimerPaused = false;
  remainingMs = initialDurationMs;
  setInputsDisabled(false);
  if (timerStatus) timerStatus.textContent = "READY";
  renderTimer();
  syncTimerButtons();
}

function handleInputChange() {
  if (isTimerRunning) return;
  const inputMs = getInputDurationMs();
  initialDurationMs = inputMs > 0 ? inputMs : DEFAULT_TIMER_MS;
  remainingMs = initialDurationMs;
  isTimerPaused = false;
  if (timerStatus) timerStatus.textContent = "READY";
  renderTimer();
  syncTimerButtons();
}

timerHhinput?.addEventListener("input", handleInputChange);
timerMminput?.addEventListener("input", handleInputChange);
timerSsinput?.addEventListener("input", handleInputChange);

startStopBtn?.addEventListener("click", toggleTimerStartStop);
pauseBtn?.addEventListener("click", toggleTimerPauseContinue);
resetBtn?.addEventListener("click", resetCountdown);

renderTimer();
syncTimerButtons();