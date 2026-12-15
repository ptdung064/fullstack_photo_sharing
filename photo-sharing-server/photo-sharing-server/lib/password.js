const crypto = require("crypto");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password, storedPassword) {
  const [algorithm, salt, storedHash] = String(storedPassword || "").split("$");
  if (algorithm !== "scrypt" || !salt || !storedHash) {
    return false;
  }

  const expectedHash = Buffer.from(storedHash, "hex");
  const actualHash = crypto.scryptSync(password, salt, expectedHash.length);
  return (
    expectedHash.length === actualHash.length &&
    crypto.timingSafeEqual(expectedHash, actualHash)
  );
}

module.exports = { hashPassword, verifyPassword };
