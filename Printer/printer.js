// printer.js
// Virtual Printer v1.1 - JS-dominant UI + printing animation + sound
// Guarda este archivo como "printer.js" y abre index.html (minimalista)

// --------- Base styles (via JS) ----------
document.body.style.background = "#0f0f10";
document.body.style.fontFamily = "Arial, sans-serif";
document.body.style.color = "#eee";
document.body.style.margin = "24px";
document.body.style.display = "flex";
document.body.style.flexDirection = "column";
document.body.style.alignItems = "center";
document.body.style.gap = "12px";

// Title (ASCII-safe)
const title = document.createElement("h1");
title.textContent = "Virtual Printer";
title.style.margin = "6px 0 10px";
document.body.appendChild(title);

// Container for controls
const controls = document.createElement("div");
controls.style.display = "flex";
controls.style.flexDirection = "column";
controls.style.alignItems = "center";
controls.style.gap = "8px";
document.body.appendChild(controls);

// Textarea
const textarea = document.createElement("textarea");
textarea.placeholder = "Escribe lo que quieras imprimir (max 500 chars, 25 lines)...";
textarea.rows = 6;
textarea.cols = 48;
textarea.maxLength = 500;
textarea.style.padding = "8px";
textarea.style.borderRadius = "6px";
textarea.style.border = "none";
textarea.style.outline = "none";
textarea.style.resize = "vertical";
textarea.style.fontSize = "14px";
controls.appendChild(textarea);

// Info line (ASCII-safe)
const info = document.createElement("div");
info.style.fontSize = "13px";
info.style.opacity = "0.9";
info.textContent = "Lineas: 0 / 25  ·  Chars: 0 / 500";
controls.appendChild(info);

// Print button
const printBtn = document.createElement("button");
printBtn.textContent = "Imprimir";
printBtn.style.padding = "10px 18px";
printBtn.style.borderRadius = "6px";
printBtn.style.border = "none";
printBtn.style.cursor = "pointer";
printBtn.style.fontSize = "15px";
controls.appendChild(printBtn);

// Printer icon (ASCII)
const printerIcon = document.createElement("div");
printerIcon.textContent = "[ PRINTER ]";
printerIcon.style.fontSize = "40px";
printerIcon.style.marginTop = "6px";
printerIcon.style.letterSpacing = "2px";
document.body.appendChild(printerIcon);

// Paper stage (area where paper appears)
const stage = document.createElement("div");
stage.style.width = "360px";
stage.style.minHeight = "120px";
stage.style.height = "260px";
stage.style.position = "relative";
stage.style.overflow = "hidden";
stage.style.display = "flex";
stage.style.justifyContent = "center";
stage.style.alignItems = "flex-start";
stage.style.paddingTop = "8px";
document.body.appendChild(stage);

// A shelf to simulate printer mouth (visual separation)
const shelf = document.createElement("div");
shelf.style.width = "100%";
shelf.style.height = "18px";
shelf.style.position = "absolute";
shelf.style.top = "0";
shelf.style.left = "0";
shelf.style.pointerEvents = "none";
shelf.style.background = "linear-gradient(180deg,#222,#111)";
stage.appendChild(shelf);

// The area where printed papers stack (we'll append paper elements here)
const paperContainer = document.createElement("div");
paperContainer.style.width = "100%";
paperContainer.style.display = "flex";
paperContainer.style.flexDirection = "column";
paperContainer.style.alignItems = "center";
paperContainer.style.gap = "8px";
paperContainer.style.paddingTop = "28px"; // leaves space for the shelf (mouth)
paperContainer.style.boxSizing = "border-box";
stage.appendChild(paperContainer);

// Status message
const status = document.createElement("div");
status.style.marginTop = "6px";
status.style.fontSize = "13px";
status.style.opacity = "0.95";
status.textContent = "Ready.";
document.body.appendChild(status);

// ---------- Settings / limits ----------
const MAX_LINES = 25;
const MAX_CHARS = 500;
const LINE_HEIGHT = 20; // px per line (approx)
const PAPER_SIDE_PADDING = 12; // px padding inside paper
const PRINT_SPEED_PX_PER_SEC = 220; // visual speed of paper emerging

// ---------- Audio (WebAudio) ----------
let audioCtx = null;
let soundInterval = null;
let motorOsc = null;

function playTick() {
  if (!audioCtx) return;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = "square";
  o.frequency.setValueAtTime(900, audioCtx.currentTime);
  g.gain.setValueAtTime(0, audioCtx.currentTime);
  g.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + 0.001);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.09);
  o.connect(g);
  g.connect(audioCtx.destination);
  o.start();
  o.stop(audioCtx.currentTime + 0.11);
}

function startMotor() {
  if (!audioCtx) return;
  if (motorOsc) return;
  motorOsc = audioCtx.createOscillator();
  const mg = audioCtx.createGain();
  motorOsc.type = "sawtooth";
  motorOsc.frequency.setValueAtTime(80, audioCtx.currentTime);
  mg.gain.setValueAtTime(0.008, audioCtx.currentTime);
  motorOsc.connect(mg);
  mg.connect(audioCtx.destination);
  motorOsc.start();
}
function stopMotor() {
  if (!motorOsc) return;
  try { motorOsc.stop(); } catch (e) {}
  motorOsc = null;
}

// ---------- Utils ----------
function updateInfo() {
  const lines = textarea.value.split("\n").length;
  const chars = textarea.value.length;
  info.textContent = `Lineas: ${lines} / ${MAX_LINES}  ·  Chars: ${chars} / ${MAX_CHARS}`;
}
textarea.addEventListener("input", updateInfo);

// Create a paper element with content text (but height 0 initially)
function createPaperElement(text, targetHeightPx) {
  const paper = document.createElement("div");
  paper.style.width = "320px";
  paper.style.background = "#fff";
  paper.style.color = "#000";
  paper.style.boxShadow = "0 6px 18px rgba(0,0,0,0.45)";
  paper.style.borderRadius = "6px";
  paper.style.overflow = "hidden";
  paper.style.boxSizing = "border-box";
  paper.style.padding = `${PAPER_SIDE_PADDING}px`;
  paper.style.height = "0px";
  paper.style.transition = "height 0s"; // we'll animate manually with rAF
  paper.style.display = "flex";
  paper.style.flexDirection = "column";
  paper.style.alignItems = "flex-start";

  const content = document.createElement("pre");
  content.style.margin = "0";
  content.style.whiteSpace = "pre-wrap";
  content.style.wordWrap = "break-word";
  content.style.fontFamily = "inherit";
  content.style.fontSize = "14px";
  content.textContent = text;
  paper.appendChild(content);

  paper._targetHeight = targetHeightPx + "px";
  paper._numericTarget = targetHeightPx;

  return paper;
}

// Animate the paper "emerging" slowly until it reaches target height.
// Returns a Promise that resolves when done.
function animatePaperEmergence(paper) {
  return new Promise((resolve) => {
    const startHeight = 0;
    const target = paper._numericTarget;
    const startTime = performance.now();
    const durationMs = Math.max(250, (target / PRINT_SPEED_PX_PER_SEC) * 1000); // at least 250ms

    function frame(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const ease = 1 - Math.pow(1 - t, 3);
      const current = Math.round(startHeight + (target - startHeight) * ease);
      paper.style.height = current + "px";

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        paper.style.height = target + "px";
        resolve();
      }
    }
    requestAnimationFrame(frame);
  });
}

// ---------- Printing logic ----------
let printing = false;

async function doPrint(text) {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  printing = true;
  status.textContent = "Printing...";

  const lines = text.split("\n");
  const numericTarget = Math.min(MAX_LINES, lines.length) * LINE_HEIGHT + PAPER_SIDE_PADDING * 2;

  const paper = createPaperElement(text, numericTarget);
  paperContainer.prepend(paper); // newest on top

  startMotor();
  soundInterval = setInterval(playTick, 70);

  await animatePaperEmergence(paper);

  clearInterval(soundInterval);
  stopMotor();
  soundInterval = null;

  status.textContent = "Done. Paper printed.";
  printing = false;
}

// ---------- UI hooking ----------
printBtn.addEventListener("click", async () => {
  if (printing) {
    status.textContent = "Printer busy...";
    return;
  }

  const raw = textarea.value;
  const text = raw.replace(/\r/g, ""); // normalize CRLF

  if (!text.trim()) {
    alert("No hay nada para imprimir.");
    return;
  }

  const lines = text.split("\n");
  if (lines.length > MAX_LINES) {
    alert(`Demasiadas lineas (max ${MAX_LINES}). Tienes: ${lines.length}`);
    return;
  }
  if (text.length > MAX_CHARS) {
    alert(`Demasiados caracteres (max ${MAX_CHARS}).`);
    return;
  }

  try {
    await doPrint(text);
  } catch (e) {
    console.error("Error printing:", e);
    status.textContent = "Error during printing.";
    printing = false;
  }
});

// Shortcut: Ctrl/Cmd + Enter
textarea.addEventListener("keydown", (ev) => {
  if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
    ev.preventDefault();
    printBtn.click();
  }
});

// initialize info
updateInfo();