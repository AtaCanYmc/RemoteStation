/**
 * RemoteStation site: interactive remote, serial monitor and key map.
 */

// 1. Key map. Mirrors the `buttons` table in src/IRtoHIDmapper.cpp.
const KEYMAP_DATA = [
  // Movement (4)
  { name: "UP", hex: "0x80BF53AC", hid: "KEY_UP_ARROW", action: "Directional Pad Up", mode: "PS4" },
  { name: "DOWN", hex: "0x80BF4BB4", hid: "KEY_DOWN_ARROW", action: "Directional Pad Down", mode: "PS4" },
  { name: "LEFT", hex: "0x80BF9966", hid: "KEY_LEFT_ARROW", action: "Directional Pad Left", mode: "PS4" },
  { name: "RIGHT", hex: "0x80BF837C", hid: "KEY_RIGHT_ARROW", action: "Directional Pad Right", mode: "PS4" },

  // General (7)
  { name: "OK", hex: "0x80BF738C", hid: "KEY_KP_ENTER", action: "Cross (Confirm / Select)", mode: "PS4" },
  { name: "EXIT", hex: "0x80BFA35C", hid: "0x08 (Backspace)", action: "Circle (Back / Cancel)", mode: "PS4" },
  { name: "LANG", hex: "0x80BF609F", hid: "KEY_ESC", action: "Circle (Alternative Escape)", mode: "PS4" },
  { name: "MENU", hex: "0x80BFA956", hid: "KEY_PAUSE", action: "PlayStation Button (Tap / Home)", mode: "PS4" },
  { name: "ON_OFF", hex: "0x80BF3BC4", hid: "KEY_PAUSE (1000ms)", action: "PlayStation Button (Hold / Power)", mode: "PS4" },
  { name: "FAV", hex: "0x80BF916E", hid: "KEY_PRINT_SCREEN", action: "Share Menu", mode: "PS4" },
  { name: "OPT", hex: "0x80BF6996", hid: "KEY_F3", action: "Options Menu", mode: "PS4" },

  // Numpad (10)
  { name: "NUM_0", hex: "0x80BFE11E", hid: "'0'", action: "Numeric Input 0", mode: "PS4" },
  { name: "NUM_1", hex: "0x80BF49B6", hid: "'1'", action: "Numeric Input 1 / YouTube Mode Selector", mode: "PS4" },
  { name: "NUM_2", hex: "0x80BFC936", hid: "'2'", action: "Numeric Input 2 / Disney+ Mode Selector", mode: "PS4" },
  { name: "NUM_3", hex: "0x80BF33CC", hid: "'3'", action: "Numeric Input 3 / Browser Mode Selector", mode: "PS4" },
  { name: "NUM_4", hex: "0x80BF718E", hid: "'4'", action: "Numeric Input 4 / Netflix Mode Selector", mode: "PS4" },
  { name: "NUM_5", hex: "0x80BFF10E", hid: "'5'", action: "Numeric Input 5", mode: "PS4" },
  { name: "NUM_6", hex: "0x80BF13EC", hid: "'6'", action: "Numeric Input 6", mode: "PS4" },
  { name: "NUM_7", hex: "0x80BF51AE", hid: "'7'", action: "Numeric Input 7", mode: "PS4" },
  { name: "NUM_8", hex: "0x80BFD12E", hid: "'8'", action: "Numeric Input 8", mode: "PS4" },
  { name: "NUM_9", hex: "0x80BF23DC", hid: "'9'", action: "Numeric Input 9", mode: "PS4" },

  // YouTube Shortcuts (7)
  { name: "PLAY", hex: "0x80BF708F", hid: "0x20 (Space)", action: "Play / Pause Toggle", mode: "Youtube" },
  { name: "REWIND", hex: "0x80BFD02F", hid: "'J'", action: "Seek Backward 10s", mode: "Youtube" },
  { name: "FAST_FORWARD", hex: "0x80BF30CF", hid: "'L'", action: "Seek Forward 10s", mode: "Youtube" },
  { name: "MUTE", hex: "0x80BF39C6", hid: "'M'", action: "Toggle Audio Mute", mode: "Youtube" },
  { name: "PREV", hex: "0x80BFA05F", hid: "KEY_F4", action: "Previous Video / Track", mode: "Youtube" },
  { name: "NEXT", hex: "0x80BFE01F", hid: "KEY_F5", action: "Next Video / Track", mode: "Youtube" },
  { name: "INFO", hex: "0x80BF0BF4", hid: "'S'", action: "Focus Search Input", mode: "Youtube" },

  // Disney+ Shortcuts (3)
  { name: "MUTE", hex: "0x80BF39C6", hid: "'M'", action: "Toggle Audio Mute", mode: "Disney+" },
  { name: "REWIND", hex: "0x80BFD02F", hid: "'O'", action: "Rewind Stream", mode: "Disney+" },
  { name: "FAST_FORWARD", hex: "0x80BF30CF", hid: "'P'", action: "Fast Forward Stream", mode: "Disney+" },

  // PS4 Browser (2)
  { name: "INFO", hex: "0x80BF0BF4", hid: "KEY_F1", action: "Focus URL / Address Bar", mode: "Browser" },
  { name: "SUBT", hex: "0x80BF31CE", hid: "KEY_F2", action: "Toggle Full Screen Mode", mode: "Browser" },

  // Netflix Shortcuts (5)
  { name: "PLAY", hex: "0x80BF708F", hid: "0x20 (Space)", action: "Play / Pause Toggle", mode: "Netflix" },
  { name: "MUTE", hex: "0x80BF39C6", hid: "'M'", action: "Toggle Audio Mute", mode: "Netflix" },
  { name: "REWIND", hex: "0x80BFD02F", hid: "KEY_LEFT_ARROW", action: "Seek Backward 10s", mode: "Netflix" },
  { name: "FAST_FORWARD", hex: "0x80BF30CF", hid: "KEY_RIGHT_ARROW", action: "Seek Forward 10s", mode: "Netflix" },
  { name: "INFO", hex: "0x80BF0BF4", hid: "'S'", action: "Search & Audio / Subtitle", mode: "Netflix" }
];

const RADIO_TV = "0x80BFBB44";
const HOLD = "0xFFFFFFFF";
const DEFAULT_MODE = "Youtube";
const MODE_BY_DIGIT = { NUM_1: "Youtube", NUM_2: "Disney+", NUM_3: "Browser", NUM_4: "Netflix" };
const MODE_LABELS = { PS4: "System", Youtube: "YouTube", "Disney+": "Disney+", Browser: "Browser", Netflix: "Netflix" };

// 2. Firmware state machine. Mirrors PlaystationControl::controlSignal.
class Decoder {
  mode = DEFAULT_MODE;
  last = null;

  get armed() {
    return this.last === RADIO_TV;
  }

  /** Returns { type: "key" | "armed" | "mode" | "ignored", entry? } for one code. */
  receive(code) {
    if (code === HOLD) {
      code = this.last;
    } else if (this.armed) {
      const digit = KEYMAP_DATA.find(k => k.hex === code);
      this.mode = MODE_BY_DIGIT[digit?.name] ?? DEFAULT_MODE;
      this.last = null;
      return { type: "mode" };
    }

    if (code === RADIO_TV) {
      this.last = RADIO_TV;
      return { type: "armed" };
    }

    const entry = KEYMAP_DATA.find(k => k.hex === code && (k.mode === "PS4" || k.mode === this.mode));
    if (!entry) {
      this.last = null;
      return { type: "ignored" };
    }
    this.last = code;
    return { type: "key", entry };
  }
}

const byId = id => document.getElementById(id);

// 3. Interactive remote
const remoteDecoder = new Decoder();
const waveform = byId("waveform");
const led = byId("remote-led");
const modeKey = document.querySelector('[data-key="RADIO_TV"]');

/** SVG path of a NEC frame: 9 ms mark, 4.5 ms space, 32 pulse-distance bits, stop mark. */
function necPath(hex) {
  const HIGH = 6;
  const LOW = 70;
  const UNIT = 0.5625; // ms
  const PX_PER_MS = 9.8;
  const bits = parseInt(hex, 16).toString(2).padStart(32, "0");
  let x = 4;
  let d = `M0 ${LOW}H${x}`;
  const pulse = (mark, space) => {
    d += `V${HIGH}H${(x += mark * PX_PER_MS).toFixed(1)}V${LOW}H${(x += space * PX_PER_MS).toFixed(1)}`;
  };
  pulse(9, 4.5);
  for (const bit of bits) pulse(UNIT, bit === "1" ? UNIT * 3 : UNIT);
  pulse(UNIT, 0);
  return `${d}H680`;
}

function restartAnimation(el, className) {
  el.classList.remove(className);
  el.getBoundingClientRect(); // force reflow so the animation runs again
  el.classList.add(className);
}

function pressRemote(name, animate = true) {
  const code = name === "RADIO_TV" ? RADIO_TV : KEYMAP_DATA.find(k => k.name === name).hex;
  const result = remoteDecoder.receive(code);
  const label = MODE_LABELS[remoteDecoder.mode];

  byId("waveform-path").setAttribute("d", necPath(code));
  if (animate) {
    restartAnimation(waveform, "is-sending");
    restartAnimation(led, "is-on");
  }

  const [key, action] = {
    key: () => [result.entry.hid, result.entry.action],
    armed: () => ["None", "Waiting for a profile: press 1 to 4"],
    mode: () => ["None", `Switched to the ${label} profile`],
    ignored: () => ["None", `Not used in the ${label} profile`]
  }[result.type]();

  byId("out-code").textContent = code;
  byId("out-key").textContent = key;
  byId("out-action").textContent = action;
  byId("out-mode").textContent = label;
  modeKey.classList.toggle("is-armed", remoteDecoder.armed);
}

document.querySelectorAll(".remote [data-key]").forEach(btn => {
  btn.addEventListener("click", () => pressRemote(btn.dataset.key));
});
pressRemote("PLAY", false);

// 4. Serial monitor
const BAUD_RATE = 9600; // fixed in src/main.cpp
const MAX_LOG_LINES = 500;
const btnConnect = byId("btn-connect");
const terminalScreen = byId("terminal-screen");
const statusText = byId("status-text");

let port = null;
let reader = null;
let serialDecoder = new Decoder();
let packetCount = 0;

function log(text, type = "note") {
  const line = document.createElement("div");
  line.className = `log-${type}`;
  line.textContent = text;
  terminalScreen.appendChild(line);
  while (terminalScreen.childElementCount > MAX_LOG_LINES) terminalScreen.firstChild.remove();
  terminalScreen.scrollTop = terminalScreen.scrollHeight;
}

function updateMonitor() {
  byId("packet-count").textContent = packetCount;
  byId("active-profile-text").textContent = MODE_LABELS[serialDecoder.mode];
}

function processLine(line) {
  if (!line) return;
  if (!/^[0-9A-F]{1,8}$/i.test(line)) {
    log(line);
    return;
  }

  packetCount++;
  const code = "0x" + line.toUpperCase().padStart(8, "0");
  const { type, entry } = serialDecoder.receive(code);
  const label = MODE_LABELS[serialDecoder.mode];
  const prefix = code === HOLD ? `${code}  (held)` : code;

  if (type === "key") log(`${prefix}  ${entry.name}: sent ${entry.hid}, ${entry.action}`, "key");
  else if (type === "armed") log(`${prefix}  RADIO_TV: waiting for a profile number`, "key");
  else if (type === "mode") log(`${prefix}  Switched to the ${label} profile`, "key");
  else log(`${prefix}  No key assigned in the ${label} profile`);
  updateMonitor();
}

/** Reads until the user disconnects or the board is unplugged, then cleans up. */
async function readUntilClosed() {
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop();
      lines.forEach(line => processLine(line.trim()));
    }
    log("Disconnected.");
  } catch (err) {
    log(`Connection lost: ${err.message} Plug the board in and connect again.`, "error");
  } finally {
    reader.releaseLock();
    await port.close().catch(() => {});
    reader = null;
    port = null;
    btnConnect.textContent = "Connect board";
    statusText.textContent = "Not connected";
  }
}

async function connect() {
  btnConnect.disabled = true;
  try {
    const selected = await navigator.serial.requestPort();
    await selected.open({ baudRate: BAUD_RATE });
    port = selected;
    reader = port.readable.getReader();
    serialDecoder = new Decoder();
    packetCount = 0;
    updateMonitor();
    btnConnect.textContent = "Disconnect board";
    statusText.textContent = "Connected";
    log("Connected. Point the remote at the receiver and press a button.");
    readUntilClosed();
  } catch (err) {
    // NotFoundError means the user closed the port picker
    if (err.name !== "NotFoundError") {
      log(`Could not open the port: ${err.message} Close other serial monitors and try again.`, "error");
    }
  } finally {
    btnConnect.disabled = false;
  }
}

btnConnect.addEventListener("click", () => (reader ? reader.cancel() : connect()));
byId("btn-clear-term").addEventListener("click", () => terminalScreen.replaceChildren());

if ("serial" in navigator) {
  log("Connect a flashed board to start.");
} else {
  byId("serial-unsupported").hidden = false;
  btnConnect.disabled = true;
}

// 5. Copy buttons
async function copyText(btn, text) {
  const label = btn.dataset.label ??= btn.textContent;
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = "Copied";
  } catch {
    btn.textContent = "Copy failed";
  }
  setTimeout(() => { btn.textContent = label; }, 1500);
}

byId("btn-copy-term").addEventListener("click", e => copyText(e.currentTarget, terminalScreen.innerText));
document.querySelectorAll(".command").forEach(block => {
  const btn = block.querySelector(".copy");
  btn.addEventListener("click", () => copyText(btn, block.querySelector("code").textContent));
});

// 6. Key map table
const filters = byId("keymap-filters");
const search = byId("key-search");
let activeFilter = "all";

function renderKeymap() {
  const term = search.value.toLowerCase().trim();
  const rows = KEYMAP_DATA
    .filter(k => activeFilter === "all" || k.mode === activeFilter)
    .filter(k => [k.name, k.hex, k.hid, k.action].some(v => v.toLowerCase().includes(term)))
    .map(k => {
      const tr = document.createElement("tr");
      for (const [text, isCode] of [[k.name], [k.hex, true], [k.hid, true], [k.action], [MODE_LABELS[k.mode]]]) {
        const cell = tr.insertCell();
        const target = isCode ? cell.appendChild(document.createElement("code")) : cell;
        target.textContent = text;
      }
      return tr;
    });

  if (rows.length === 0) {
    const tr = document.createElement("tr");
    const cell = tr.insertCell();
    cell.colSpan = 5;
    cell.textContent = "No keys match. Clear the search or choose All.";
    rows.push(tr);
  }
  byId("keymap-tbody").replaceChildren(...rows);
}

for (const [mode, label] of [["all", "All"], ...Object.entries(MODE_LABELS)]) {
  const count = mode === "all" ? KEYMAP_DATA.length : KEYMAP_DATA.filter(k => k.mode === mode).length;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = `${label} (${count})`;
  btn.setAttribute("aria-pressed", String(mode === activeFilter));
  btn.addEventListener("click", () => {
    activeFilter = mode;
    for (const other of filters.children) other.setAttribute("aria-pressed", String(other === btn));
    renderKeymap();
  });
  filters.appendChild(btn);
}

search.addEventListener("input", renderKeymap);
renderKeymap();

// 7. Theme
const root = document.documentElement;

byId("theme-toggle").addEventListener("click", () => {
  const systemDark = matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = root.dataset.theme ? root.dataset.theme === "dark" : systemDark;
  root.dataset.theme = isDark ? "light" : "dark";
  try {
    localStorage.setItem("color-scheme", root.dataset.theme);
  } catch {
    // Storage blocked: the choice lasts for this visit only
  }
});

window.addEventListener("storage", e => {
  if (e.key !== "color-scheme") return;
  if (e.newValue) root.dataset.theme = e.newValue;
  else delete root.dataset.theme;
});
