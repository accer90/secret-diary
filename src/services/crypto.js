// Web Crypto API service for Dearly
// All encryption and key derivation stays strictly client-side.

export const PBKDF2_ITERATIONS = 310000;
export const BACKUP_FORMAT_VERSION = 1;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export class InvalidPasswordError extends Error {
  constructor(message = 'That password did not match this diary vault.') {
    super(message);
    this.name = 'InvalidPasswordError';
  }
}

export function isWebCryptoAvailable() {
  return Boolean(
    typeof window !== 'undefined' &&
      window.crypto &&
      window.crypto.subtle &&
      typeof window.crypto.getRandomValues === 'function'
  );
}

export function bytesToBase64(bytes) {
  const uint8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const chunkSize = 0x8000;
  const chunks = [];
  for (let i = 0; i < uint8.length; i += chunkSize) {
    const slice = uint8.subarray(i, i + chunkSize);
    chunks.push(String.fromCharCode(...slice));
  }
  return btoa(chunks.join(''));
}

export function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function generateSalt() {
  const salt = new Uint8Array(16);
  window.crypto.getRandomValues(salt);
  return bytesToBase64(salt);
}

export function generateIv() {
  const iv = new Uint8Array(12);
  window.crypto.getRandomValues(iv);
  return iv;
}

export function generateId() {
  if (typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export async function deriveVaultKey(password, saltBase64, iterations = PBKDF2_ITERATIONS) {
  if (!isWebCryptoAvailable()) {
    throw new Error('Web Crypto API is unavailable in this browser.');
  }
  const passwordBytes = textEncoder.encode(password);
  const saltBytes = base64ToBytes(saltBase64);

  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    passwordBytes,
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

function buildAad(aadText) {
  return aadText ? textEncoder.encode(aadText) : undefined;
}

export async function encryptJson(key, data, aadText = '') {
  const iv = generateIv();
  const plaintext = textEncoder.encode(JSON.stringify(data));
  const additionalData = buildAad(aadText);

  const cipherBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
      ...(additionalData ? { additionalData } : {}),
    },
    key,
    plaintext
  );

  return {
    iv: bytesToBase64(iv),
    cipher: bytesToBase64(cipherBuffer),
  };
}

export async function decryptJson(key, encryptedPayload, aadText = '') {
  const iv = base64ToBytes(encryptedPayload.iv);
  const cipherBytes = base64ToBytes(encryptedPayload.cipher);
  const additionalData = buildAad(aadText);

  const plainBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv,
      ...(additionalData ? { additionalData } : {}),
    },
    key,
    cipherBytes
  );

  return JSON.parse(textDecoder.decode(plainBuffer));
}

export async function encryptBytes(key, rawBuffer, aadText = '') {
  const iv = generateIv();
  const additionalData = buildAad(aadText);

  const cipherBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
      ...(additionalData ? { additionalData } : {}),
    },
    key,
    rawBuffer
  );

  return {
    iv: bytesToBase64(iv),
    cipherBuffer,
  };
}

export async function decryptBytes(key, ivBase64, cipherBuffer, aadText = '') {
  const iv = base64ToBytes(ivBase64);
  const additionalData = buildAad(aadText);

  return window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv,
      ...(additionalData ? { additionalData } : {}),
    },
    key,
    cipherBuffer
  );
}

export async function createVaultVerification(key, vaultId) {
  return encryptJson(
    key,
    {
      type: 'dearly-vault-verification',
      vaultId,
      version: 1,
    },
    `dearly-vault:${vaultId}`
  );
}

export async function verifyVaultKey(key, vaultId, verification) {
  try {
    const payload = await decryptJson(key, verification, `dearly-vault:${vaultId}`);
    if (
      !payload ||
      payload.type !== 'dearly-vault-verification' ||
      payload.vaultId !== vaultId
    ) {
      throw new InvalidPasswordError();
    }
    return true;
  } catch (err) {
    if (err instanceof InvalidPasswordError) {
      throw err;
    }
    throw new InvalidPasswordError();
  }
}

export function evaluatePasswordStrength(password) {
  const value = password || '';
  const checks = {
    length: value.length >= 8,
    long: value.length >= 12,
    lowerUpper: /[a-z]/.test(value) && /[A-Z]/.test(value),
    number: /\d/.test(value),
    symbol: /[^A-Za-z0-9]/.test(value),
  };

  if (!value) {
    return {
      score: 0,
      label: 'Enter a password',
      color: '#E5D5DC',
      checks,
      hint: 'Use at least 8 characters — a personal phrase works wonderfully.',
    };
  }

  if (value.length < 8) {
    return {
      score: 1,
      label: 'Too short',
      color: '#E07A94',
      checks,
      hint: 'Use at least 8 characters to protect your private diary.',
    };
  }

  let points = 1;
  if (checks.long) points += 1;
  if (checks.lowerUpper) points += 1;
  if (checks.number) points += 1;
  if (checks.symbol) points += 1;

  if (points <= 2) {
    return {
      score: 2,
      label: 'Gentle',
      color: '#E99EB4',
      checks,
      hint: 'Add uppercase letters, numbers, or symbols for stronger protection.',
    };
  }

  if (points === 3) {
    return {
      score: 3,
      label: 'Strong',
      color: '#D9799A',
      checks,
      hint: 'Good protection for your private memories.',
    };
  }

  return {
    score: 4,
    label: 'Very strong',
    color: '#B85B7E',
    checks,
    hint: 'Your diary vault key is well protected.',
  };
}
