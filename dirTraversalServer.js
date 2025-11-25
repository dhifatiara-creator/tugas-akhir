const express = require("express");
const path = require("path");
const app = express();

app.use(express.json());

// Folder aman (safe directory)
const SAFE_DIR = path.join(__dirname, "public");

app.get("/file", (req, res) => {
  const { name } = req.query;

  if (!name) return res.status(400).json({ error: "filename missing" });

  // Normalisasi path agar tidak keluar dari safer folder
  const requestedPath = path.normalize(path.join(SAFE_DIR, name));

  // Proteksi traversal (path harus dimulai dengan SAFE_DIR)
  if (!requestedPath.startsWith(SAFE_DIR)) {
    return res.status(403).json({ error: "Directory traversal attempt detected" });
  }

  res.sendFile(requestedPath, (err) => {
    if (err) res.status(404).json({ error: "file not found" });
  });
});

app.listen(3004, () => console.log("Directory Traversal Protected server running at http://localhost:3004"));
