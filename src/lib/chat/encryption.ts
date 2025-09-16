// Message Encryption and Security Layer
// This service handles end-to-end encryption for chat messages

import CryptoJS from 'crypto-js';

export class ChatEncryptionService {
  private algorithm = 'AES';
  private keySize = 256;
  private ivSize = 128;

  // Generate encryption key
  generateKey(): string {
    return CryptoJS.lib.WordArray.random(this.keySize / 8).toString();
  }

  // Generate initialization vector
  generateIV(): string {
    return CryptoJS.lib.WordArray.random(this.ivSize / 8).toString();
  }

  // Encrypt message content
  encryptMessage(content: string, key: string): { encrypted: string; iv: string } {
    try {
      const iv = this.generateIV();
      const encrypted = CryptoJS.AES.encrypt(content, key, {
        iv: CryptoJS.enc.Hex.parse(iv),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      }).toString();

      return { encrypted, iv };
    } catch (error) {
      console.error('Error encrypting message:', error);
      throw new Error('Failed to encrypt message');
    }
  }

  // Decrypt message content
  decryptMessage(encrypted: string, key: string, iv: string): string {
    try {
      const decrypted = CryptoJS.AES.decrypt(encrypted, key, {
        iv: CryptoJS.enc.Hex.parse(iv),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      }).toString(CryptoJS.enc.Utf8);

      if (!decrypted) {
        throw new Error('Failed to decrypt message');
      }

      return decrypted;
    } catch (error) {
      console.error('Error decrypting message:', error);
      throw new Error('Failed to decrypt message');
    }
  }

  // Encrypt file content
  async encryptFile(file: File, key: string): Promise<{ encrypted: Blob; iv: string }> {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
      const iv = this.generateIV();
      
      const encrypted = CryptoJS.AES.encrypt(wordArray, key, {
        iv: CryptoJS.enc.Hex.parse(iv),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });

      const encryptedArray = this.wordArrayToArrayBuffer(encrypted.ciphertext);
      const encryptedBlob = new Blob([encryptedArray], { type: file.type });

      return { encrypted: encryptedBlob, iv };
    } catch (error) {
      console.error('Error encrypting file:', error);
      throw new Error('Failed to encrypt file');
    }
  }

  // Decrypt file content
  async decryptFile(encryptedBlob: Blob, key: string, iv: string, mimeType: string): Promise<File> {
    try {
      const arrayBuffer = await encryptedBlob.arrayBuffer();
      const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
      
      const decrypted = CryptoJS.AES.decrypt(
        { ciphertext: wordArray },
        key,
        {
          iv: CryptoJS.enc.Hex.parse(iv),
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7,
        }
      );

      const decryptedArray = this.wordArrayToArrayBuffer(decrypted);
      const decryptedBlob = new Blob([decryptedArray], { type: mimeType });
      
      return new File([decryptedBlob], 'decrypted_file', { type: mimeType });
    } catch (error) {
      console.error('Error decrypting file:', error);
      throw new Error('Failed to decrypt file');
    }
  }

  // Hash message for integrity check
  hashMessage(content: string): string {
    return CryptoJS.SHA256(content).toString();
  }

  // Verify message integrity
  verifyMessage(content: string, hash: string): boolean {
    const computedHash = this.hashMessage(content);
    return computedHash === hash;
  }

  // Generate secure random string
  generateSecureRandom(length: number = 32): string {
    return CryptoJS.lib.WordArray.random(length).toString();
  }

  // Derive key from password
  deriveKeyFromPassword(password: string, salt: string): string {
    return CryptoJS.PBKDF2(password, salt, {
      keySize: this.keySize / 32,
      iterations: 10000,
    }).toString();
  }

  // Generate salt for key derivation
  generateSalt(): string {
    return CryptoJS.lib.WordArray.random(128 / 8).toString();
  }

  // Encrypt metadata
  encryptMetadata(metadata: any, key: string): { encrypted: string; iv: string } {
    const metadataString = JSON.stringify(metadata);
    return this.encryptMessage(metadataString, key);
  }

  // Decrypt metadata
  decryptMetadata(encrypted: string, key: string, iv: string): any {
    const decryptedString = this.decryptMessage(encrypted, key, iv);
    return JSON.parse(decryptedString);
  }

  // Convert WordArray to ArrayBuffer
  private wordArrayToArrayBuffer(wordArray: CryptoJS.lib.WordArray): ArrayBuffer {
    const arrayOfWords = wordArray.hasOwnProperty('words') ? wordArray.words : [];
    const length = wordArray.hasOwnProperty('sigBytes') ? wordArray.sigBytes : arrayOfWords.length * 4;
    const uInt8Array = new Uint8Array(length);
    let index = 0;
    let word;
    let i;

    for (i = 0; i < length; i++) {
      word = arrayOfWords[i];
      uInt8Array[index++] = word >> 24;
      uInt8Array[index++] = (word >> 16) & 0xff;
      uInt8Array[index++] = (word >> 8) & 0xff;
      uInt8Array[index++] = word & 0xff;
    }

    return uInt8Array.buffer;
  }

  // Convert ArrayBuffer to WordArray
  private arrayBufferToWordArray(arrayBuffer: ArrayBuffer): CryptoJS.lib.WordArray {
    const uInt8Array = new Uint8Array(arrayBuffer);
    const words: number[] = [];
    let i;

    for (i = 0; i < uInt8Array.length; i += 4) {
      words.push(
        (uInt8Array[i] << 24) |
        (uInt8Array[i + 1] << 16) |
        (uInt8Array[i + 2] << 8) |
        uInt8Array[i + 3]
      );
    }

    return CryptoJS.lib.WordArray.create(words, uInt8Array.length);
  }

  // Generate key pair for asymmetric encryption (if needed)
  generateKeyPair(): { publicKey: string; privateKey: string } {
    // This is a simplified implementation
    // In a real application, you would use Web Crypto API or a library like node-forge
    const publicKey = this.generateSecureRandom(64);
    const privateKey = this.generateSecureRandom(64);
    
    return { publicKey, privateKey };
  }

  // Encrypt with public key (simplified)
  encryptWithPublicKey(content: string, publicKey: string): string {
    // This is a simplified implementation
    // In a real application, you would use proper RSA encryption
    const key = this.deriveKeyFromPassword(publicKey, 'salt');
    const encrypted = this.encryptMessage(content, key);
    return encrypted.encrypted;
  }

  // Decrypt with private key (simplified)
  decryptWithPrivateKey(encrypted: string, privateKey: string): string {
    // This is a simplified implementation
    // In a real application, you would use proper RSA decryption
    const key = this.deriveKeyFromPassword(privateKey, 'salt');
    return this.decryptMessage(encrypted, key, '');
  }
}

// Export singleton instance
export const chatEncryption = new ChatEncryptionService();
