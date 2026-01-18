// src/app/api/support/submit/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import SupportTicket from '@/models/SupportTicket';
import User from '@/models/User';

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const { email, message } = body;

    if (!email || !message) {
      return NextResponse.json(
        { error: 'Email and message are required' },
        { status: 400 }
      );
    }

    if (message.trim().length < 10) {
      return NextResponse.json(
        { error: 'Message must be at least 10 characters long' },
        { status: 400 }
      );
    }

    if (message.length > 1000) {
      return NextResponse.json(
        { error: 'Message must be less than 1000 characters' },
        { status: 400 }
      );
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      status: 'banned',
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found or not banned' },
        { status: 404 }
      );
    }

    const ticket = await SupportTicket.create({
      userId: user._id,
      userEmail: user.email,
      userName: user.fullName,
      userType: user.userType,
      message: message.trim(),
      status: 'pending',
    });

    console.log('✅ Support ticket created:', ticket._id);

    return NextResponse.json(
      {
        message: 'Your appeal has been submitted successfully. Our admin team will review it.',
        ticketId: ticket._id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error submitting support ticket:', error);
    return NextResponse.json(
      { error: 'Failed to submit support ticket. Please try again.' },
      { status: 500 }
    );
  }
}