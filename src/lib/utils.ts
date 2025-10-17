import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * A simple XOR cipher for demonstration purposes.
 * DO NOT USE THIS FOR REAL ENCRYPTION.
 * @param text The text to encrypt or decrypt.
 * @param key The key to use for the cipher.
 * @returns The processed text.
 */
export function simpleCipher(text: string, key: string): string {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    const charCode = text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    result += String.fromCharCode(charCode);
  }
  return result;
}
