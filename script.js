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