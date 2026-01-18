// src/app/api/admin/users/[userId]/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { sendApprovalEmail, sendRejectionEmail } from '@/lib/emailService';

export async function PATCH(request, context) {
  try {
    await connectDB();

    // Get userId from params (Next.js 15+ uses await for params)
    const params = await context.params;
    const { userId } = params;

    const body = await request.json();
    const { action, rejectionReason } = body;

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action' },
        { status: 400 }
      );
    }

    const updateData = {
      status: action === 'approve' ? 'approved' : 'rejected',
    };

    if (action === 'reject' && rejectionReason) {
      updateData.rejectionReason = rejectionReason;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    ).select('-password');

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Send email notification
    try {
      if (action === 'approve') {
        await sendApprovalEmail(user.email, user.fullName, user.userType);
        console.log('✅ Approval email sent to:', user.email);
      } else {
        await sendRejectionEmail(user.email, user.fullName, rejectionReason);
        console.log('✅ Rejection email sent to:', user.email);
      }
    } catch (emailError) {
      console.error('⚠️ Failed to send email notification:', emailError);
      // Don't fail the update if email fails
    }

    return NextResponse.json(
      {
        message: `User ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}