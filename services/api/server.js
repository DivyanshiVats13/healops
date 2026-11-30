const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

let requestCount = 0;
let errorCount = 0;
let slowMode = false;

app.use((req, res, next) => {
  requestCount++;
  next();
});

// Health check: returns 500 when the service is "unhealthy"
app.get("/health", (req, res) => {
  if (slowMode) {
    errorCount++;
    return res.status(500).json({ status: "unhealthy" });
  }
  res.json({ status: "ok" });
});

// Metrics in Prometheus text format
app.get("/metrics", (req, res) => {
  res.type("text/plain").send(
    `http_requests_total ${requestCount}\n` +
    `http_errors_total ${errorCount}\n` +
    `service_slow_mode ${slowMode ? 1 : 0}\n`
  );
});

// Failure simulation: crash the whole service
app.get("/chaos/crash", (req, res) => {
  res.json({ message: "Crashing service..." });
  setTimeout(() => process.exit(1), 100);
});

// Failure simulation: turn on unhealthy mode
app.get("/chaos/break", (req, res) => {
  slowMode = true;
  res.json({ message: "Service is now unhealthy" });
});

// Recovery: turn unhealthy mode off
app.get("/chaos/fix", (req, res) => {
  slowMode = false;
  res.json({ message: "Service recovered" });
});

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});