const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

let requestCount = 0;
app.use((req, res, next) => {
  requestCount++;
  next();
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/metrics", (req, res) => {
  res.type("text/plain").send(`http_requests_total ${requestCount}\n`);
});

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});