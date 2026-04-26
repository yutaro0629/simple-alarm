const clockEl = document.getElementById("clock");
const alarmInput = document.getElementById("alarmTime");
const setBtn = document.getElementById("setBtn");
const clearBtn = document.getElementById("clearBtn");
const statusEl = document.getElementById("status");
const appEl = document.querySelector(".app");

let alarmTime = null;
let ringing = false;
let audioCtx = null;
let beepTimer = null;

function pad(n) {
  return n.toString().padStart(2, "0");
}

function formatNow(d) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function tick() {
  const now = new Date();
  clockEl.textContent = formatNow(now);

  if (alarmTime && !ringing) {
    if (
      now.getHours() === alarmTime.h &&
      now.getMinutes() === alarmTime.m &&
      now.getSeconds() === 0
    ) {
      startRinging();
    }
  }
}

function startRinging() {
  ringing = true;
  statusEl.textContent = "Ringing — tap Clear to stop";
  statusEl.classList.remove("active");
  statusEl.classList.add("ringing");
  appEl.classList.add("ringing");
  playBeep();
  beepTimer = setInterval(playBeep, 900);
}

function stopRinging() {
  ringing = false;
  if (beepTimer) {
    clearInterval(beepTimer);
    beepTimer = null;
  }
  appEl.classList.remove("ringing");
  statusEl.classList.remove("ringing");
}

function playBeep() {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.25, audioCtx.currentTime + 0.02);
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.45);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.5);
  } catch (e) {
    // ignore audio errors
  }
}

function setAlarm() {
  const value = alarmInput.value;
  if (!value) {
    statusEl.textContent = "Pick a time first";
    return;
  }
  const [h, m] = value.split(":").map(Number);
  alarmTime = { h, m };
  statusEl.textContent = `Alarm set for ${pad(h)}:${pad(m)}`;
  statusEl.classList.add("active");
  statusEl.classList.remove("ringing");
  clearBtn.disabled = false;

  // Unlock audio on user gesture (mobile browsers)
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function clearAlarm() {
  alarmTime = null;
  stopRinging();
  statusEl.textContent = "No alarm set";
  statusEl.classList.remove("active");
  clearBtn.disabled = true;
}

setBtn.addEventListener("click", setAlarm);
clearBtn.addEventListener("click", clearAlarm);

tick();
setInterval(tick, 250);
