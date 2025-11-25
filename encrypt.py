from cryptography.fernet import Fernet

# generate key
key = Fernet.generate_key()
cipher = Fernet(key)

text = "Data sensitif harus terenkripsi".encode()

# encrypt
encrypted = cipher.encrypt(text)
print("Encrypted:", encrypted)

# decrypt
decrypted = cipher.decrypt(encrypted)
print("Decrypted:", decrypted.decode())
