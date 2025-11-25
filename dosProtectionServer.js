const express = require("express");
const rateLimit = require("express-rate-limit");

const app = express();
app.use(express.json());

// Proteksi DoS/DDoS (100 request / 1 menit dari 1 IP)
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 menit
  max: 100, // Max request
  message: { error: "Too many requests, try again later" }
});

app.use(limiter);

app.get("/", (req, res) => {
  res.json({ message: "DoS protection active" });
});

app.listen(3003, () => console.log("DoS Protected Server running at http://localhost:3003"));
