/**
 * Pocketful Publisher — Local Dev Server
 * Run: node server.js
 * Open: http://localhost:3000
 */

const express  = require("express");
const cors     = require("cors");
const fetch    = require("node-fetch");
const path     = require("path");

const app  = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static(path.join(__dirname)));

// ── OPTIONS preflight ────────────────────────────────────────────────────────
app.options("/api/orders", (req, res) => {
  res.setHeader("Access-Control-Allow-Origin",  "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-device-type");
  res.status(200).end();
});

// ── POST /api/orders — proxy to Pocketful ────────────────────────────────────
app.post("/api/orders", async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");

  const token = req.headers["authorization"];
  if (!token) {
    return res.status(401).json({ status: "error", message: "Missing Authorization header" });
  }

  console.log("\n[proxy] Incoming order:", JSON.stringify(req.body, null, 2));

  try {
    const upstream = await fetch("https://algo.pocketful.in/api/v1/orders", {
      method:  "POST",
      headers: {
        "Content-Type":  "application/json",
        "accept":        "application/json",
        "Authorization": token,
        "x-device-type": "WEB",
      },
      body: JSON.stringify(req.body),
    });

    const raw = await upstream.text();
    console.log("[proxy] Pocketful response:", upstream.status, raw);

    let data;
    try {
      data = raw ? JSON.parse(raw) : { status: "success", message: "Order placed" };
    } catch {
      data = { status: upstream.ok ? "success" : "error", message: raw || "Empty response" };
    }

    return res.status(upstream.status).json(data);

  } catch (err) {
    console.error("[proxy] Error:", err.message);
    return res.status(502).json({ status: "error", message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`
    Pocketful Publisher Dev Server
    UI   → http://localhost:${PORT}
    SDK  → http://localhost:${PORT}/pocketfulPublisher.js
    API  → POST http://localhost:${PORT}/api/orders
  `);
});
