// vulnServer.js (VULNERABLE - contoh untuk demonstrasi)
const express = require("express");
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// endpoint "display" yang memantulkan teks tanpa sanitasi
app.get("/display", (req, res) => {
  const text = req.query.text || "";
  // NOTE: langsung memasukkan text ke HTML — INI BERBAHAYA
  res.send(`<html><body><h1>Display</h1><div>${text}</div></body></html>`);
});

app.listen(3005, () => console.log("VULN server running at http://localhost:3005"));
