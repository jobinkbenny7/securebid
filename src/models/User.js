// src/models/User.js
import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 8,
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
  },
  userType: {
    type: String,
    enum: ['bidder', 'seller'],
    required: true,
  },
  authProvider: {
    type: String,
    enum: ['email', 'google'],
    default: 'email',
  },
  googleId: {
    type: String,
    default: null,
  },
  governmentId: {
    filename: String,
    encryptedData: String,
    iv: String,
    authTag: String,
    mimeType: String,
    fileHash: String,
    uploadedAt: Date,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'banned'],
    default: 'pending',
  },
  rejectionReason: {
    type: String,
    default: null,
  },
  banReason: {
    type: String,
    default: null,
  },
  bannedAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  lastLogin: {
    type: Date,
  },
});

// Create compound index for email + userType (allows same email for different types)
UserSchema.index({ email: 1, userType: 1 }, { unique: true });

// Prevent model recompilation in Next.js hot reload
export default mongoose.models.User || mongoose.model('User', UserSchema);