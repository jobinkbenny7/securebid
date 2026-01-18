// src/app/api/admin/users/[userId]/document/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { decryptFile } from '@/lib/fileHandler';

export async function GET(request, context) {
  try {
    await connectDB();

    // Get userId from params
    const params = await context.params;
    const { userId } = params;

    // Find user
    const user = await User.findById(userId).select('governmentId');

    if (!user || !user.governmentId) {
      return NextResponse.json(
        { error: 'Document not found' },
        { status: 404 }
      );
    }

    // Decrypt the file
    const decryptedBuffer = decryptFile(
      user.governmentId.encryptedData,
      user.governmentId.iv,
      user.governmentId.authTag
    );

    // Return decrypted file
    return new NextResponse(decryptedBuffer, {
      status: 200,
      headers: {
        'Content-Type': user.governmentId.mimeType || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${user.governmentId.filename}"`,
        'Cache-Control': 'private, no-cache, no-store, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
      },
    });
  } catch (error) {
    console.error('Document viewing error:', error);
    return NextResponse.json(
      { error: 'Failed to load document' },
      { status: 500 }
    );
  }
}