/* =========================
   CREATE POMODORO BADGE
========================= */
const badge = document.createElement('div');
badge.id = 'pomodoro-badge';
badge.className = 'badge-pil'; // Fixed typo: 'badge-pill'

badge.style.cssText = `
    position: fixed;
    top: 42px;            
    right: 140px;         
    cursor: pointer;
    background: white;
    padding: 8px 16px;    
    border-radius: 30px;  
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05); 
    font-weight: 700;     
    font-size: 0.9rem;    
    height: 37px;         
    border: 1px solid #ffffff; 
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
    box-sizing: border-box;
    transition: transform 0.25s ease;
`;
badge.innerText = '🍅 Pomodoro';

// Interaction logic
badge.addEventListener('mouseenter', () => badge.style.transform = 'scale(1.06)');
badge.addEventListener('mouseleave', () => badge.style.transform = 'scale(1)');

document.body.appendChild(badge);

// Hover effect
badge.addEventListener('mouseenter', () => badge.style.transform = 'scale(1.06)');
badge.addEventListener('mouseleave', () => badge.style.transform = 'scale(1)');

document.body.appendChild(badge);

/* =========================
   POMODORO PANEL (Beautiful UI)
========================= */
const panel = document.createElement('div');
panel.id = 'pomodoro-page';
panel.style.cssText = `
    display:none;
    position:fixed;
    top:50%;
    left:50%;
    transform:translate(-50%,-50%);
    width:380px;
    background: #ffffff;
    border-radius: 15px;
    padding: 25px 30px;
    box-shadow: 0 20px 50px rgba(0,0,0,0.2);
    z-index: 1001;
    font-family: 'Inter', sans-serif;
    color: #333;
`;
panel.innerHTML = `
<h2 style="text-align:center; margin-bottom:20px; font-size:1.5rem;">🍅 Pomodoro Timer</h2>

<div style="margin-bottom:15px;">
    <label style="display:block; margin-bottom:5px; font-weight:600;">Cycles:</label>
    <select id="pomodoro-count" style="width:100%; padding:8px; border-radius:8px; border:1px solid #ddd; outline:none;">
      <option value="1">1 Cycle</option>
      <option value="2">2 Cycles</option>
      <option value="3">3 Cycles</option>
      <option value="5" selected>5 Cycles</option>
      <option value="10">10 Cycles</option>
    </select>
</div>

<div style="margin-bottom:20px;">
    <label style="display:block; margin-bottom:5px; font-weight:600;">Work Duration (min):</label>
    <input id="pomodoro-duration" type="number" value="25" min="1" style="width:100%; padding:8px; border-radius:8px; border:1px solid #ddd; outline:none;">
</div>

<div style="display:flex; gap:12px; margin-bottom:12px;">
  <button id="start-btn" style="flex:1; cursor:pointer; background:#2ecc71; color:white; border:none; padding:12px; border-radius:8px; font-weight:bold; transition:0.2s;">Start</button>
  <button id="pause-btn" style="flex:1; cursor:pointer; background:#ffa500; color:white; border:none; padding:12px; border-radius:8px; font-weight:bold; transition:0.2s;">Pause</button>
</div>
<div style="display:flex; gap:12px; margin-bottom:20px;">
  <button id="resume-btn" style="flex:1; cursor:pointer; background:#3498db; color:white; border:none; padding:12px; border-radius:8px; font-weight:bold; transition:0.2s;">Resume</button>
  <button id="restart-btn" style="flex:1; cursor:pointer; background:#95a5a6; color:white; border:none; padding:12px; border-radius:8px; font-weight:bold; transition:0.2s;">Restart</button>
</div>

<p id="pomodoro-display" style="text-align:center; font-weight:800; font-size:2.2rem; margin:10px 0; color:#2c3e50; font-family: monospace;">00:00</p>
<button id="close-page" style="width:100%; cursor:pointer; background:#e74c3c; color:white; border:none; padding:12px; border-radius:8px; font-weight:bold; margin-top:10px;">Close</button>

<audio id="pomodoro-beep" src="https://www.soundjay.com/button/sounds/beep-07.mp3" preload="auto"></audio>
`;
document.body.appendChild(panel);

/* =========================
   BIG WORK / BREAK TEXT
========================= */
const notify = document.createElement('div');
notify.id = 'pomodoro-notify';
notify.style.cssText = `
    position:fixed;
    top:50%;
    left:50%;
    transform:translate(-50%,-50%);
    width:100vw;
    height:100vh;
    display:none;
    align-items:center;
    justify-content:center;
    font-size:25vw;
    font-weight:900;
    text-align:center;
    z-index:9999;
    pointer-events:none;
    transition: opacity 0.4s ease-in-out;
`;
document.body.appendChild(notify);

/* =========================
   LOGIC
========================= */
const beep = document.getElementById('pomodoro-beep');
const display = document.getElementById('pomodoro-display');

let timer = null;
let timeLeft = 0;
let workDuration = 0;
let totalCycles = 1;
let currentCycle = 0;
let isPaused = false;
let isBreak = false;

/* Interactions */
badge.addEventListener('click', () => { panel.style.display = 'block'; });
document.getElementById('close-page').addEventListener('click', () => { panel.style.display = 'none'; });

document.getElementById('start-btn').addEventListener('click', () => {
    totalCycles = parseInt(document.getElementById('pomodoro-count').value);
    workDuration = parseInt(document.getElementById('pomodoro-duration').value) * 60;
    currentCycle = 0;
    isBreak = false;
    isPaused = false;
    startSession();
});

document.getElementById('pause-btn').addEventListener('click', () => isPaused = true);
document.getElementById('resume-btn').addEventListener('click', () => isPaused = false);
document.getElementById('restart-btn').addEventListener('click', () => {
    clearInterval(timer);
    isBreak = false;
    currentCycle = 0;
    isPaused = false;
    startSession();
});

/* Core Functions */
function startSession() {
    if (timer) clearInterval(timer);

    if (!isBreak) {
        currentCycle++;
        if (currentCycle > totalCycles) {
            badge.innerText = '🍅 Pomodoro';
            display.innerText = 'Done!';
            alert("All Cycles Completed!");
            return;
        }
        timeLeft = workDuration;
        showBigText('WORK');
    } else {
        timeLeft = 5 * 60; // 5 minute break
        showBigText('BREAK');
    }
    runTimer();
}

function runTimer() {
    timer = setInterval(() => {
        if (isPaused) return;

        if (timeLeft <= 0) {
            clearInterval(timer);
            beep.currentTime = 0;
            beep.play();
            isBreak = !isBreak;
            setTimeout(startSession, 500); 
        } else {
            timeLeft--;
            updateUI();
        }
    }, 1000);
}

function updateUI() {
    const m = String(Math.floor(timeLeft / 60)).padStart(2, '0');
    const s = String(timeLeft % 60).padStart(2, '0');
    const tag = isBreak ? "[BREAK]" : `[${currentCycle}/${totalCycles}]`;
    display.innerText = `${m}:${s}`;
    badge.innerText = `${m}:${s} ${tag}`;
}

function showBigText(text) {
    notify.innerText = text;
    notify.style.color = text === 'WORK' ? '#2ecc71' : '#d0ff00';
    notify.style.display = 'flex';
    notify.style.opacity = '1';

    setTimeout(() => {
        notify.style.opacity = '0';
        setTimeout(() => { notify.style.display = 'none'; }, 400);
    }, 400); 
}