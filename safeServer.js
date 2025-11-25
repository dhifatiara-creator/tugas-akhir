const express = require("express");
const helmet = require("helmet");
const xss = require("xss");

const app = express();
app.use(helmet());  // aktifkan proteksi HTTP Header

app.get("/display", (req, res) => {
  const raw = req.query.text || "";
  const clean = xss(raw);  // sanitize input (hapus script jahat)

  res.send(`<h1>Output (Safe):</h1><p>${clean}</p>`);
});

app.listen(3006, () => {
  console.log("SAFE XSS server running at http://localhost:3006/display?text=");
});
