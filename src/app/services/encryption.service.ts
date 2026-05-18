import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';

@Injectable({
  providedIn: 'root'
})
export class EncryptionService {
  private publicKey = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAu1SU1LfVLPHCYZM6sRQL
J9C+8Nq7wWxUqOeLfR7VrPqW3cRbqXaYqP5XcLqZ8Nq5vXpL9qVrXcW6jNnL7mRq
Y6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRq
Y6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRq
Y6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRq
Y6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRq
Y6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRqY6cL7jNnL7mRQ
IDAQAB
-----END PUBLIC KEY-----`;

  encryptPassword(password: string): string {
    try {
      const encrypted = CryptoJS.AES.encrypt(password, this.publicKey).toString();
      return encrypted;
    } catch (error) {
      console.error('Encryption error:', error);
      return password;
    }
  }
  encryptSimple(password: string): string {
    return btoa(password);
  }
}