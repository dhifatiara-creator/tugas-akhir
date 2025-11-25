const express = require("express");
const bodyParser = require("body-parser");
const crypto = require("crypto");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors());

// Symmetric Key & IV (harus sama di decrypt server)
const key = crypto.randomBytes(32);   // 256 bit
const iv = crypto.randomBytes(16);    // 128 bit

app.post("/encrypt", (req, res) => {
    const text = req.body.text;

    const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
    let encrypted = cipher.update(text, "utf-8", "base64");
    encrypted += cipher.final("base64");

    res.json({
        original: text,
        encrypted,
        key: key.toString("base64"),
        iv: iv.toString("base64"),
    });
});

app.listen(3000, () => console.log("Encrypt Server running on http://localhost:3000"));
