import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * A simple substitution and permutation cipher for demonstration purposes.
 * This is NOT cryptographically secure.
 * DO NOT USE THIS FOR REAL ENCRYPTION.
 * @param text The text to encrypt or decrypt.
 * @param key The key to use for the cipher.
 * @returns The processed text.
 */
export function simpleCipher(text: string, key: string): string {
  // 1. Create a key-based substitution map (S-box)
  const sBox = Array.from({ length: 256 }, (_, i) => i);
  let j = 0;
  for (let i = 0; i < 256; i++) {
    j = (j + sBox[i] + key.charCodeAt(i % key.length)) % 256;
    [sBox[i], sBox[j]] = [sBox[j], sBox[i]]; // Swap
  }

  // 2. Apply the cipher (RC4-like stream cipher)
  let i = 0;
  j = 0;
  let result = '';
  for (let charIndex = 0; charIndex < text.length; charIndex++) {
    i = (i + 1) % 256;
    j = (j + sBox[i]) % 256;
    [sBox[i], sBox[j]] = [sBox[j], sBox[i]]; // Swap
    const keyStreamChar = sBox[(sBox[i] + sBox[j]) % 256];
    const charCode = text.charCodeAt(charIndex) ^ keyStreamChar;
    result += String.fromCharCode(charCode);
  }
  return result;
}
