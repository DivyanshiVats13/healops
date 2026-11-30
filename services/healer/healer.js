const API = "http://localhost:3000";
const CHECK_EVERY_MS = 2000;
const MAX_RETRIES = 3;
const COOLDOWN_MS = 5000;

let brokenSince = null;
let retries = 0;
let lastRepair = 0;
let escalated = false;

async function isHealthy() {
  try {
    const res = await fetch(`${API}/health`);
    return res.status === 200;
  } catch {
    return false;
  }
}

async function repair() {
  console.log("Repair: sending fix command");
  try {
    await fetch(`${API}/chaos/fix`);
  } catch {}
}

async function check() {
  const healthy = await isHealthy();
  const now = Date.now();

  if (healthy) {
    if (brokenSince) {
      const secs = ((now - brokenSince) / 1000).toFixed(1);
      console.log(`RECOVERED. Recovery time: ${secs}s`);
      brokenSince = null;
      retries = 0;
      escalated = false;
    }
    return;
  }

  if (!brokenSince) {
    brokenSince = now;
    console.log(`[${new Date().toLocaleTimeString()}] FAILURE DETECTED`);
  }

  if (retries >= MAX_RETRIES) {
    if (!escalated) {
      console.log("Max retries reached. Human approval needed.");
      escalated = true;
    }
    return;
  }

  if (now - lastRepair < COOLDOWN_MS) return;

  retries++;
  lastRepair = now;
  console.log(`Attempt ${retries} of ${MAX_RETRIES}`);
  await repair();
}

console.log("Healer started. Watching /health every 2s...");
setInterval(check, CHECK_EVERY_MS);