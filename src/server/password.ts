import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

// Hash password memakai scrypt bawaan Node.js (tanpa dependensi tambahan).
// Format tersimpan: scrypt$<salt base64>$<hash base64>. Salt acak per akun, jadi password sama → hash berbeda.
const KEY_LENGTH = 64;
const OPTIONS: ScryptOptions = { N: 16384, r: 8, p: 1 };

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize("NFKC"), salt, KEY_LENGTH, OPTIONS, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await derive(password, salt);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = await derive(password, Buffer.from(saltB64, "base64"));
  // Perbandingan waktu-konstan agar lama proses tidak membocorkan berapa byte yang cocok.
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

// Hash tiruan untuk email yang tidak terdaftar: verifikasi tetap dijalankan supaya waktu respons
// "email tidak ada" dan "password salah" tidak bisa dibedakan.
export const DUMMY_HASH = `scrypt$${Buffer.alloc(16).toString("base64")}$${Buffer.alloc(KEY_LENGTH).toString("base64")}`;
