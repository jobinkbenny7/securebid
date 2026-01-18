// src/app/api/auth/register/route.js
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { registerSchema } from '@/lib/validation';
import { encryptFile, validateFile, sanitizeFilename, generateFileHash } from '@/lib/fileHandler';
import { sendRegistrationEmail } from '@/lib/emailService';

export async function POST(request) {
  try {
    await connectDB();

    const formData = await request.formData();
    
    const userData = {
      fullName: formData.get('fullName'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword'),
      userType: formData.get('userType'),
    };

    const governmentIdFile = formData.get('governmentId');

    // Validate input
    const validatedData = registerSchema.parse(userData);

    // Check if email is banned (check both bidder and seller accounts)
    const bannedUser = await User.findOne({ 
      email: validatedData.email,
      status: 'banned'
    });
    
    if (bannedUser) {
      return NextResponse.json(
        { error: 'This email has been banned from creating accounts. Please contact support.' },
        { status: 403 }
      );
    }

    // Check if user already exists for this specific type (email + userType combination)
    const existingUser = await User.findOne({ 
      email: validatedData.email,
      userType: validatedData.userType
    });
    
    if (existingUser) {
      return NextResponse.json(
        { error: `You already have a ${validatedData.userType} account with this email.` },
        { status: 400 }
      );
    }

    // Validate file
    if (!governmentIdFile || governmentIdFile.size === 0) {
      return NextResponse.json(
        { error: 'Government ID is required' },
        { status: 400 }
      );
    }

    // Validate file security
    const fileValidation = validateFile(governmentIdFile);
    if (!fileValidation.valid) {
      return NextResponse.json(
        { error: fileValidation.error },
        { status: 400 }
      );
    }

    // Hash password with high salt rounds
    const hashedPassword = await bcrypt.hash(validatedData.password, 12);

    // Convert file to buffer
    const bytes = await governmentIdFile.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate file hash for integrity verification
    const fileHash = generateFileHash(buffer, validatedData.email);

    // Encrypt file data for secure storage
    const { encryptedData, iv, authTag } = encryptFile(buffer);

    // Sanitize filename
    const sanitizedFilename = sanitizeFilename(governmentIdFile.name);

    // Create new user with encrypted file
    const newUser = await User.create({
      fullName: validatedData.fullName,
      email: validatedData.email,
      phone: validatedData.phone,
      password: hashedPassword,
      userType: validatedData.userType,
      governmentId: {
        filename: sanitizedFilename,
        encryptedData: encryptedData,
        iv: iv,
        authTag: authTag,
        mimeType: governmentIdFile.type,
        fileHash: fileHash,
        uploadedAt: new Date(),
      },
      status: 'pending',
    });

    // Remove sensitive data from response
    const userResponse = {
      id: newUser._id,
      email: newUser.email,
      fullName: newUser.fullName,
      userType: newUser.userType,
      status: newUser.status,
    };

    // Send registration confirmation email
    try {
      await sendRegistrationEmail(
        newUser.email,
        newUser.fullName,
        newUser.userType
      );
      console.log('✅ Registration email sent to:', newUser.email);
    } catch (emailError) {
      console.error('⚠️ Failed to send registration email:', emailError);
      // Don't fail the registration if email fails
    }

    return NextResponse.json(
      {
        message: 'Registration successful! Please wait for admin approval.',
        user: userResponse,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 }
    );
  }
}