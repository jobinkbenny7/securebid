// src/app/api/admin/users/[userId]/unban/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import SupportTicket from '@/models/SupportTicket';
import { sendApprovalEmail } from '@/lib/emailService';

export async function POST(request, context) {
  try {
    await connectDB();

    // Get userId from params
    const params = await context.params;
    const { userId } = params;

    const body = await request.json();
    const { ticketId } = body;

    // Find and update user
    const user = await User.findByIdAndUpdate(
      userId,
      {
        status: 'approved',
        banReason: null,
        bannedAt: null,
      },
      { new: true }
    ).select('-password');

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Mark support ticket as resolved if provided
    if (ticketId) {
      await SupportTicket.findByIdAndUpdate(ticketId, {
        status: 'resolved',
        resolvedAt: new Date(),
      });
    }

    // Send approval email to notify user
    try {
      await sendApprovalEmail(user.email, user.fullName, user.userType);
      console.log('✅ Unban notification email sent to:', user.email);
    } catch (emailError) {
      console.error('⚠️ Failed to send unban email:', emailError);
      // Don't fail the unban if email fails
    }

    return NextResponse.json(
      {
        message: 'User unbanned successfully',
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error unbanning user:', error);
    return NextResponse.json(
      { error: 'Failed to unban user' },
      { status: 500 }
    );
  }
}