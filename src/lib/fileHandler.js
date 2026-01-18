// src/lib/fileHandler.js
import crypto from 'crypto';

// Encryption configuration
const ENCRYPTION_ALGORITHM = 'aes-256-gcm';
const ENCRYPTION_KEY = process.env.FILE_ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');
const IV_LENGTH = 16;

/**
 * Encrypt file data for secure storage
 * @param {Buffer} buffer - File buffer to encrypt
 * @returns {Object} Encrypted data with IV and auth tag
 */
export function encryptFile(buffer) {
  try {
    // Generate random initialization vector
    const iv = crypto.randomBytes(IV_LENGTH);
    
    // Create encryption key from environment variable
    const key = Buffer.from(ENCRYPTION_KEY.slice(0, 64), 'hex');
    
    // Create cipher
    const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv);
    
    // Encrypt the file
    const encrypted = Buffer.concat([
      cipher.update(buffer),
      cipher.final()
    ]);
    
    // Get authentication tag for integrity verification
    const authTag = cipher.getAuthTag();
    
    return {
      encryptedData: encrypted.toString('base64'),
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    };
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt file');
  }
}

/**
 * Decrypt file data for viewing
 * @param {string} encryptedData - Base64 encrypted data
 * @param {string} ivHex - Initialization vector in hex
 * @param {string} authTagHex - Authentication tag in hex
 * @returns {Buffer} Decrypted file buffer
 */
export function decryptFile(encryptedData, ivHex, authTagHex) {
  try {
    // Convert hex strings back to buffers
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const key = Buffer.from(ENCRYPTION_KEY.slice(0, 64), 'hex');
    const encrypted = Buffer.from(encryptedData, 'base64');
    
    // Create decipher
    const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    
    // Decrypt the file
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final()
    ]);
    
    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt file');
  }
}

/**
 * Validate file before upload
 * @param {File} file - File to validate
 * @returns {Object} Validation result
 */
export function validateFile(file) {
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'application/pdf'
  ];
  
  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: 'File size must be less than 5MB'
    };
  }
  
  // Check file type
  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Only images (JPEG, PNG, WebP) and PDF files are allowed'
    };
  }
  
  // Check file name for malicious content
  const maliciousPatterns = [
    /\.exe$/i,
    /\.bat$/i,
    /\.cmd$/i,
    /\.sh$/i,
    /\.php$/i,
    /\.js$/i,
    /<script/i,
    /javascript:/i
  ];
  
  for (const pattern of maliciousPatterns) {
    if (pattern.test(file.name)) {
      return {
        valid: false,
        error: 'File name contains potentially dangerous content'
      };
    }
  }
  
  return { valid: true };
}

/**
 * Sanitize filename to prevent directory traversal attacks
 * @param {string} filename - Original filename
 * @returns {string} Sanitized filename
 */
export function sanitizeFilename(filename) {
  return filename
    .replace(/[^a-zA-Z0-9.-]/g, '_') // Replace special chars
    .replace(/\.{2,}/g, '.') // Remove multiple dots
    .replace(/^\.+/, '') // Remove leading dots
    .slice(0, 255); // Limit length
}

/**
 * Generate secure file metadata hash
 * @param {Buffer} buffer - File buffer
 * @param {string} userId - User ID
 * @returns {string} SHA-256 hash
 */
export function generateFileHash(buffer, userId) {
  return crypto
    .createHash('sha256')
    .update(buffer)
    .update(userId)
    .update(Date.now().toString())
    .digest('hex');
}