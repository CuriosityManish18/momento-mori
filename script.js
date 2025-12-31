// ─── Persistence layer (no UI changes) ──────────────────────────────────────

// Unified storage helper: chrome.storage.local (primary) + localStorage mirror.
const store = {
  async set(obj) {
    try {
      if (chrome?.storage?.local) {
        await chrome.storage.local.set(obj);
      }
    } catch (_) {}
    // Mirror to localStorage so tracker.js (canvas) can read immediately
    for (const [k, v] of Object.entries(obj)) {
      localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
    }
  },
  async get(keys) {
    let data = {};
    try {
      if (chrome?.storage?.local) {
        data = await chrome.storage.local.get(keys);
      }
    } catch (_) {}
    const list = Array.isArray(keys) ? keys : (keys || Object.keys(data));
    for (const k of list) {
      if (data[k] == null) {
        const raw = localStorage.getItem(k);
        if (raw != null) {
          try { data[k] = JSON.parse(raw); } catch { data[k] = raw; }
        }
      }
    }
    return data;
  },
  async clear() {
    try { if (chrome?.storage?.local) await chrome.storage.local.clear(); } catch (_) {}
    localStorage.clear();
  }
};

const KEYS = ["trackerName","trackerTask","trackerDays","trackerStartDate","trackerStatus"];

async function syncToLocalStorage() {
  const data = await store.get(KEYS);
  for (const k of Object.keys(data)) {
    if (data[k] != null) {
      localStorage.setItem(k, typeof data[k] === "string" ? data[k] : JSON.stringify(data[k]));
    }
  }
}

// Save journey (wired by #start-btn click; UI unchanged)
async function startJourney() {
  const name = document.getElementById("name")?.value?.trim();
  const task = document.getElementById("task")?.value?.trim() || document.getElementById("mission")?.value?.trim();
  const days = parseInt(document.getElementById("days")?.value, 10);

  if (!name || !task || !Number.isInteger(days) || days < 1) {
    alert("Please fill in all fields correctly.");
    return;
  }

  await store.set({
    trackerName: name,
    trackerTask: task,
    trackerDays: days,
    trackerStartDate: new Date().toISOString(),
    trackerStatus: "active"
  });

  document.title = task;
  window.location.href = "tracker.html";
}

// Optional reset (if your markup has #reset-btn; no UI changes)
async function resetJourney() {
  await store.clear();
  window.location.href = "login.html";
}

// Guards + wiring (covers direct opens; router handles new tabs)
window.addEventListener("DOMContentLoaded", async () => {
  const isLogin = window.location.pathname.endsWith("login.html");
  const isTracker = window.location.pathname.endsWith("tracker.html");

  // Ensure localStorage is populated so tracker.js can render immediately
  await syncToLocalStorage();

  const data = await store.get(KEYS);
  const hasJourney = !!(data.trackerName && data.trackerTask && data.trackerDays && data.trackerStartDate);

  if (isLogin && hasJourney) {
    window.location.replace("tracker.html");
    return;
  }
  if (isTracker && !hasJourney) {
    window.location.replace("login.html");
    return;
  }

  const startBtn = document.getElementById("start-btn");
  if (startBtn) startBtn.addEventListener("click", startJourney);

  const resetBtn = document.getElementById("reset-btn");
  if (resetBtn) resetBtn.addEventListener("click", resetJourney);
});
