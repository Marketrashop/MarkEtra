import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";

function getEncryptionKey(): Buffer {
  const value = process.env.GIFT_CARD_ENCRYPTION_KEY;
  if (!value || !/^[a-fA-F0-9]{64}$/.test(value)) {
    throw new Error("GIFT_CARD_ENCRYPTION_KEY must be a 64-character hexadecimal key.");
  }
  return Buffer.from(value, "hex");
}

function normalizeGiftCardCode(code: string): string {
  return code.trim().replace(/[\s-]+/g, "").toUpperCase();
}

export function hashGiftCardCode(code: string): string {
  const key = getEncryptionKey();
  const hashKey = createHmac("sha256", key).update("mark etra gift card lookup v1").digest();
  return createHmac("sha256", hashKey).update(normalizeGiftCardCode(code)).digest("hex");
}

export function encryptGiftCardSecret(value: string): string {
  const key = getEncryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, encrypted].map((part) => part.toString("base64url")).join(".");
}

export function decryptGiftCardSecret(value: string): string {
  const [ivPart, tagPart, encryptedPart] = value.split(".");
  if (!ivPart || !tagPart || !encryptedPart) throw new Error("Invalid encrypted gift card secret.");
  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), Buffer.from(ivPart, "base64url"));
  decipher.setAuthTag(Buffer.from(tagPart, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(encryptedPart, "base64url")), decipher.final()]).toString("utf8");
}

export function normalizeGiftCardInput(value: string): string {
  return normalizeGiftCardCode(value);
}
