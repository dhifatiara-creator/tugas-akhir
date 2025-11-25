const express = require("express");
const crypto = require("crypto");
const app = express();

app.use(express.json());

// Generate RSA key pair
const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
  modulusLength: 2048,
});

// Route untuk generate signed request
app.post("/sign", (req, res) => {
  const data = req.body.data;
  const signature = crypto.sign("sha256", Buffer.from(data), privateKey).toString("base64");
  res.json({ data, signature });
});

// Route proteksi CSRF - harus ada signature
app.post("/verify", (req, res) => {
  const { data, signature } = req.body;

  const isVerified = crypto.verify(
    "sha256",
    Buffer.from(data),
    publicKey,
    Buffer.from(signature, "base64")
  );

  if (!isVerified) {
    return res.status(401).json({ error: "CSRF Attempt Detected - Invalid Signature" });
  }

  res.json({ message: "Valid signature - Request Accepted" });
});

app.listen(3007, () => console.log("CSRF protection server running on port 3007"));
