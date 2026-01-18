// src/app/api/admin/support/tickets/[ticketId]/reject/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import SupportTicket from '@/models/SupportTicket';

export async function POST(request, context) {
  try {
    await connectDB();

    // Get ticketId from params
    const params = await context.params;
    const { ticketId } = params;

    const body = await request.json();
    const { rejectionNote } = body;

    // Mark support ticket as resolved with rejection note
    const ticket = await SupportTicket.findByIdAndUpdate(
      ticketId,
      {
        status: 'resolved',
        resolvedAt: new Date(),
        rejectionNote: rejectionNote || 'Appeal was not approved',
      },
      { new: true }
    );

    if (!ticket) {
      return NextResponse.json(
        { error: 'Ticket not found' },
        { status: 404 }
      );
    }

    console.log('✅ Appeal rejected, ticket marked as resolved:', ticketId);

    return NextResponse.json(
      {
        message: 'Appeal rejected successfully',
        ticket,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error rejecting appeal:', error);
    return NextResponse.json(
      { error: 'Failed to reject appeal' },
      { status: 500 }
    );
  }
}