const DURATIONS = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
const LABELS = { focus: 'TIME TO FOCUS', short: 'SHORT BREAK', long: 'LONG BREAK' };
const HINTS = {
  focus: 'A fresh start is a good start.',
  short: 'Step away. Stretch. Breathe.',
  long: 'You’ve earned a slower moment.'
};
const CIRCUMFERENCE = 2 * Math.PI * 110;

const timeDisplay = document.querySelector('#time');
const timerLabel = document.querySelector('#timer-label');
const timerHint = document.querySelector('#timer-hint');
const sessionNote = document.querySelector('#session-note');
const sessionCount = document.querySelector('#session-count');
const startButton = document.querySelector('#start-button');
const startText = document.querySelector('#start-text');
const startIcon = document.querySelector('#start-icon');
const progressRing = document.querySelector('.ring-progress');
const modeButtons = [...document.querySelectorAll('.mode-button')];

let mode = 'focus';
let remaining = DURATIONS[mode];
let deadline = null;
let intervalId = null;
let running = false;
let sessions = loadSessions();

function loadSessions() {
  try {
    const saved = Number(window.localStorage.getItem('goodfocus-sessions'));
    return Number.isSafeInteger(saved) && saved >= 0 ? saved : 0;
  } catch {
    return 0;
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');
  return `${minutes}:${secs}`;
}

function render() {
  timeDisplay.textContent = formatTime(remaining);
  timeDisplay.setAttribute('aria-label', `${Math.floor(remaining / 60)} minutes ${remaining % 60} seconds`);
  timerLabel.textContent = LABELS[mode];
  timerHint.textContent = HINTS[mode];
  sessionCount.textContent = sessions.toString();
  startText.textContent = running ? 'Pause timer' : 'Start focusing';
  startIcon.textContent = running ? 'Ⅱ' : '▶';
  startButton.setAttribute('aria-label', running ? 'Pause timer' : `Start ${mode === 'focus' ? 'focusing' : 'break'}`);
  progressRing.style.strokeDasharray = `${CIRCUMFERENCE}`;
  progressRing.style.strokeDashoffset = `${CIRCUMFERENCE * (1 - remaining / DURATIONS[mode])}`;
  document.title = `${formatTime(remaining)} — Focus Timer`;
}

function stopTimer() {
  window.clearInterval(intervalId);
  intervalId = null;
  deadline = null;
  running = false;
}

function tick() {
  remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  if (remaining === 0) {
    stopTimer();
    if (mode === 'focus') {
      sessions += 1;
      try {
        window.localStorage.setItem('goodfocus-sessions', sessions.toString());
      } catch {
        // The current session count remains available even when storage is disabled.
      }
      sessionNote.textContent = 'Lovely work. Take a little break.';
    } else {
      sessionNote.textContent = 'Break complete. Ready when you are.';
    }
  }
  render();
}

function toggleTimer() {
  if (running) {
    remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    stopTimer();
    sessionNote.textContent = 'Paused. Pick it up whenever you’re ready.';
    render();
    return;
  }
  if (remaining === 0) remaining = DURATIONS[mode];
  running = true;
  deadline = Date.now() + remaining * 1000;
  sessionNote.textContent = mode === 'focus' ? 'You’re doing great. Stay with it.' : 'Enjoy this little pause.';
  render();
  intervalId = window.setInterval(tick, 250);
}

function resetTimer() {
  stopTimer();
  remaining = DURATIONS[mode];
  sessionNote.textContent = 'Pick one thing. Give it your attention.';
  render();
}

function selectMode(nextMode) {
  if (running || mode === nextMode) return;
  mode = nextMode;
  remaining = DURATIONS[mode];
  sessionNote.textContent = mode === 'focus' ? 'Pick one thing. Give it your attention.' : 'A little pause goes a long way.';
  modeButtons.forEach((button) => {
    const active = button.dataset.mode === mode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active.toString());
  });
  render();
}

startButton.addEventListener('click', toggleTimer);
document.querySelector('#reset-button').addEventListener('click', resetTimer);
modeButtons.forEach((button) => {
  button.addEventListener('click', () => selectMode(button.dataset.mode));
});

render();
