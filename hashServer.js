const express = require("express");
const bcrypt = require("bcrypt");
const app = express();
app.use(express.json());

const saltRounds = 10;

// Endpoint untuk generate hash password
app.post("/hash", async (req, res) => {
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ error: "password missing" });
  }

  try {
    const hash = await bcrypt.hash(password, saltRounds);
    res.json({ hash });
  } catch (err) {
    res.status(500).json({ error: "hashing failed" });
  }
});

// Endpoint untuk verify password
app.post("/verify", async (req, res) => {
  const { password, hash } = req.body;

  if (!password || !hash) {
    return res.status(400).json({ error: "password or hash missing" });
  }

  const match = await bcrypt.compare(password, hash);
  res.json({ match });
});

app.listen(3002, () => console.log("Hash server running at http://localhost:3002"));
