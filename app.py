from flask import Flask, request, jsonify
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import os
import base64

app = Flask(__name__)

# === Konfigurasi (untuk simulasi) ===
# Gunakan environment variable atau file konfigurasi dalam produksi
# Untuk simulasi, kita generate key jika tidak ada
KEY_PATH = "symmetric.key"
if os.path.exists(KEY_PATH):
    key = open(KEY_PATH, "rb").read()
else:
    key = AESGCM.generate_key(bit_length=256)
    open(KEY_PATH, "wb").write(key)

aesgcm = AESGCM(key)

# Simple in-memory store: id -> base64(nonce||ciphertext||tag)
store = {}

def encrypt_bytes(plaintext: bytes, associated_data: bytes = None) -> bytes:
    # nonce 12 bytes
    nonce = os.urandom(12)
    ct = aesgcm.encrypt(nonce, plaintext, associated_data)
    # AESGCM.encrypt returns ciphertext||tag, so store nonce + ct
    return nonce + ct

def decrypt_bytes(blob: bytes, associated_data: bytes = None) -> bytes:
    nonce = blob[:12]
    ct_tag = blob[12:]
    return aesgcm.decrypt(nonce, ct_tag, associated_data)

@app.route("/encrypt", methods=["POST"])
def encrypt_route():
    # JSON: { "plaintext": "text", "aad": "optional" }
    data = request.get_json(force=True)
    plaintext = data.get("plaintext", "")
    aad = data.get("aad")
    if isinstance(plaintext, str):
        plaintext = plaintext.encode()
    aad_b = aad.encode() if isinstance(aad, str) else None

    blob = encrypt_bytes(plaintext, associated_data=aad_b)
    b64 = base64.b64encode(blob).decode()
    return jsonify({"cipher": b64})

@app.route("/decrypt", methods=["POST"])
def decrypt_route():
    # JSON: { "cipher": "base64(...)", "aad": "optional" }
    data = request.get_json(force=True)
    b64 = data.get("cipher")
    if not b64:
        return jsonify({"error": "cipher missing"}), 400
    aad = data.get("aad")
    aad_b = aad.encode() if isinstance(aad, str) else None

    try:
        blob = base64.b64decode(b64)
        pt = decrypt_bytes(blob, associated_data=aad_b)
        return jsonify({"plaintext": pt.decode()})
    except Exception as e:
        return jsonify({"error": "decryption failed", "detail": str(e)}), 400

@app.route("/store", methods=["POST"])
def store_route():
    # JSON: { "id": "optional_id", "plaintext": "..." }
    data = request.get_json(force=True)
    pid = data.get("id") or os.urandom(6).hex()
    plaintext = data.get("plaintext", "")
    if isinstance(plaintext, str):
        plaintext = plaintext.encode()
    blob = encrypt_bytes(plaintext)
    store[pid] = base64.b64encode(blob).decode()
    return jsonify({"id": pid})

@app.route("/retrieve/<pid>", methods=["GET"])
def retrieve_route(pid):
    b64 = store.get(pid)
    if not b64:
        return jsonify({"error": "not found"}), 404
    try:
        blob = base64.b64decode(b64)
        pt = decrypt_bytes(blob)
        return jsonify({"id": pid, "plaintext": pt.decode()})
    except Exception as e:
        return jsonify({"error": "decryption failed", "detail": str(e)}), 400

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
