// src/app/api/admin/users/[userId]/ban/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { sendBanEmail } from '@/lib/emailService';

export async function POST(request, context) {
  try {
    await connectDB();

    // Get userId from params
    const params = await context.params;
    const { userId } = params;

    const body = await request.json();
    const { banReason } = body;

    // Find and update user
    const user = await User.findByIdAndUpdate(
      userId,
      {
        status: 'banned',
        banReason: banReason || 'No specific reason provided',
        bannedAt: new Date(),
      },
      { new: true }
    ).select('-password');

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Send ban notification email
    try {
      await sendBanEmail(user.email, user.fullName, banReason);
      console.log('✅ Ban email sent to:', user.email);
    } catch (emailError) {
      console.error('⚠️ Failed to send ban email:', emailError);
      // Don't fail the ban if email fails
    }

    return NextResponse.json(
      {
        message: 'User banned successfully',
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error banning user:', error);
    return NextResponse.json(
      { error: 'Failed to ban user' },
      { status: 500 }
    );
  }
}