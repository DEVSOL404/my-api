// server.js
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

// Make sure Render knows we're alive and can parse JSON
app.use(express.json());

// Where to store the submissions on the server
const DATA_FILE = path.join(__dirname, "submissions.jsonl");

// Helper to append one line of JSON safely
function appendLine(row) {
  fs.appendFileSync(
    DATA_FILE,
    JSON.stringify(row) + "\n",
    "utf8"
  );
}

// Health check (for quick test)
app.get("/health", (_req, res) => {
  res.json({ ok: true, ts: new Date().toISOString() });
});

// Receive login from frontend
app.post("/api/login", (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: "missing fields" });
  }

  appendLine({
    email,
    password,
    ts: new Date().toISOString(),
  });

  res.json({ status: "ok" });
});

// Return all saved submissions
app.get("/api/submissions", (_req, res) => {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return res.json([]);
    }

    const lines = fs
      .readFileSync(DATA_FILE, "utf8")
      .trim()
      .split("\n")
      .filter(l => l.trim().length > 0)
      .map(l => JSON.parse(l));

    res.json(lines);
  } catch (err) {
    console.error("read error:", err);
    res.status(500).json({ error: "server read failure" });
  }
});

// IMPORTANT: use Render's port, not 10000
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});