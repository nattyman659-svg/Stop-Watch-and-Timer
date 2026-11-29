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
const timerDisplay = document.getElementById('timer-display');
const statusDisplay = document.getElementById('status-display');
const startStopBtn = document.getElementById('startStopBtn');
const pauseContinueBtn = document.getElementById('pauseContinueBtn');
const resetBtn = document.getElementById('resetBtn');

let startTime = null;
let timerInterval = null;
let isRunning = false;
let isPaused = false;
let elapsedTime = 0;

function formatTime(ms) {
const totalSeconds = Math.floor(ms / 1000);
const minutes = Math.floor(totalSeconds / 60);
const seconds = totalSeconds % 60;
const milliseconds = ms % 1000;
const hours = Math.floor(totalSeconds / 3600);
const pad = (num, digits = 2) => String(num).padStart(digits, '0');
timerDisplay.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(milliseconds, 3)}`;
}
return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(milliseconds, 3)}`;

function updateTimer() {
  const now = Date.now();
  elapsedTime = now - startTime;
  const timeDifference = totalTimeInSeconds * 1000 - elapsedTime;
  timerDisplay.textContent = formatTime(timeDifference);
}


function startTimer() {
  if (!isRunning) {
    startTime = Date.now() - elapsedTime;
    timerInterval = setInterval(updateTimer, 10);
    isRunning = true;
    isPaused = false;
    startStopBtn.textContent = 'Stop';
    pauseContinueBtn.style.display = 'inline-block';
    statusDisplay.textContent = 'Running';
  }

isRunning = false;
clearInterval(timerInterval);
startStopBtn.textContent = 'Start';
pauseContinueBtn.style.display = 'none';
statusDisplay.textContent = 'Stopped';
}

function pauseTimer() {
  if (isRunning && !isPaused) {
    clearInterval(timerInterval);
    isPaused = true;
    pauseContinueBtn.textContent = 'Continue';
    statusDisplay.textContent = 'Paused';
  }
}
function continueTimer() {
  if (isRunning && isPaused) {
    startTime = Date.now() - elapsedTime;
    timerInterval = setInterval(updateTimer, 10);
    isPaused = false;
    pauseContinueBtn.textContent = 'Pause';
    statusDisplay.textContent = 'Running';
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  isRunning = false;
  isPaused = false;
  elapsedTime = 0;
  timerDisplay.textContent = formatTime(totalTimeInSeconds * 1000);
  startStopBtn.textContent = 'Start';
  pauseContinueBtn.style.display = 'none';
  statusDisplay.textContent = 'Stopped';
}

startStopBtn.addEventListener('click', startTimer);
pauseContinueBtn.addEventListener('click', () => {
  if (isPaused) {
    continueTimer();
  } else {
    pauseTimer();
  }
});
resetBtn.addEventListener('click', resetTimer); 
