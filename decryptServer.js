const express = require("express");
const bodyParser = require("body-parser");
const crypto = require("crypto");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors());

app.post("/decrypt", (req, res) => {
    const encrypted = req.body.encrypted;
    const key = Buffer.from(req.body.key, "base64");
    const iv = Buffer.from(req.body.iv, "base64");

    try {
        const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
        let decrypted = decipher.update(encrypted, "base64", "utf-8");
        decrypted += decipher.final("utf-8");

        res.json({ decrypted });
    } catch (e) {
        res.json({ error: "Decrypt failed" });
    }
});

app.listen(3001, () => console.log("Decrypt Server running on http://localhost:3001"));
