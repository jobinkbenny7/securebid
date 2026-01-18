// src/app/admin/support/page.js
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MessageSquare, CheckCircle, Clock, User, Mail, Calendar, Shield, LogOut } from 'lucide-react';

export default function AdminSupportPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [unbanning, setUnbanning] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionNote, setRejectionNote] = useState('');
  const [rejecting, setRejecting] = useState(false);

  useEffect(() => {
    fetchTickets();
  }, [filter]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/support/tickets?status=${filter}`);
      const data = await response.json();
      setTickets(data.tickets || []);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnban = async (ticketId, userId) => {
    if (!confirm('Are you sure you want to unban this user and approve their appeal?')) {
      return;
    }

    setUnbanning(true);
    try {
      const response = await fetch(`/api/admin/users/${userId}/unban`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId }),
      });

      if (response.ok) {
        alert('User unbanned successfully! They can now login.');
        fetchTickets();
        setSelectedTicket(null);
      } else {
        const data = await response.json();
        alert('Failed to unban user: ' + data.error);
      }
    } catch (error) {
      console.error('Error unbanning user:', error);
      alert('Failed to unban user');
    } finally {
      setUnbanning(false);
    }
  };

  const handleRejectAppeal = async () => {
    if (!selectedTicket) return;

    setRejecting(true);
    try {
      const response = await fetch(`/api/admin/support/tickets/${selectedTicket._id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rejectionNote }),
      });

      if (response.ok) {
        alert('Appeal rejected. Ticket marked as resolved.');
        fetchTickets();
        setShowRejectModal(false);
        setSelectedTicket(null);
        setRejectionNote('');
      } else {
        const data = await response.json();
        alert('Failed to reject appeal: ' + data.error);
      }
    } catch (error) {
      console.error('Error rejecting appeal:', error);
      alert('Failed to reject appeal');
    } finally {
      setRejecting(false);
    }
  };

  const stats = {
    all: tickets.length,
    pending: tickets.filter(t => t.status === 'pending').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="bg-black/30 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <MessageSquare className="w-8 h-8 text-cyan-400" />
                Support Tickets
              </h1>
              <p className="text-purple-300 mt-1">Ban appeal requests from users</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/admin/dashboard')}
                className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all"
              >
                Back to Dashboard
              </button>
              <button
                onClick={() => {
                  document.cookie = 'token=; Max-Age=0; path=/;';
                  router.push('/login');
                }}
                className="p-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-all"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-cyan-500/50 transition-all cursor-pointer"
               onClick={() => setFilter('all')}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-medium">All Tickets</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.all}</p>
              </div>
              <MessageSquare className="w-12 h-12 text-cyan-400" />
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-yellow-500/50 transition-all cursor-pointer"
               onClick={() => setFilter('pending')}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-medium">Pending</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.pending}</p>
              </div>
              <Clock className="w-12 h-12 text-yellow-400" />
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-green-500/50 transition-all cursor-pointer"
               onClick={() => setFilter('resolved')}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-medium">Resolved</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.resolved}</p>
              </div>
              <CheckCircle className="w-12 h-12 text-green-400" />
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-3 mb-6">
          {['all', 'pending', 'resolved'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-3 rounded-xl font-semibold capitalize transition-all ${
                filter === status
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                  : 'bg-white/5 text-purple-300 hover:bg-white/10'
              }`}
            >
              {status} ({status === 'all' ? stats.all : status === 'pending' ? stats.pending : stats.resolved})
            </button>
          ))}
        </div>

        {/* Tickets List */}
        <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : tickets.length === 0 ? (
            <div className="text-center p-12">
              <MessageSquare className="w-16 h-16 text-purple-400 mx-auto mb-4" />
              <p className="text-purple-300">No {filter !== 'all' ? filter : ''} support tickets</p>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {tickets.map((ticket) => (
                <div
                  key={ticket._id}
                  className="p-6 hover:bg-white/5 transition-all cursor-pointer"
                  onClick={() => setSelectedTicket(ticket)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-white">{ticket.userName}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          ticket.userType === 'bidder' 
                            ? 'bg-blue-500/20 text-blue-300' 
                            : 'bg-purple-500/20 text-purple-300'
                        }`}>
                          {ticket.userType}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          ticket.status === 'pending'
                            ? 'bg-yellow-500/20 text-yellow-300'
                            : 'bg-green-500/20 text-green-300'
                        }`}>
                          {ticket.status}
                        </span>
                      </div>
                      <p className="text-purple-300 text-sm mb-2">{ticket.userEmail}</p>
                      <p className="text-white line-clamp-2">{ticket.message}</p>
                      <p className="text-purple-400 text-xs mt-2">
                        Submitted: {new Date(ticket.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTicket(ticket);
                      }}
                      className="ml-4 px-4 py-2 bg-cyan-500/20 text-cyan-300 rounded-lg hover:bg-cyan-500/30 transition-all"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl border border-white/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-white">Support Ticket Details</h3>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                  selectedTicket.status === 'pending'
                    ? 'bg-yellow-500/20 text-yellow-300'
                    : 'bg-green-500/20 text-green-300'
                }`}>
                  {selectedTicket.status}
                </span>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* User Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="w-4 h-4 text-purple-300" />
                    <p className="text-purple-300 text-sm">Full Name</p>
                  </div>
                  <p className="text-white font-semibold">{selectedTicket.userName}</p>
                </div>

                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Mail className="w-4 h-4 text-purple-300" />
                    <p className="text-purple-300 text-sm">Email</p>
                  </div>
                  <p className="text-white font-semibold">{selectedTicket.userEmail}</p>
                </div>

                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-purple-300" />
                    <p className="text-purple-300 text-sm">User Type</p>
                  </div>
                  <p className="text-white font-semibold capitalize">{selectedTicket.userType}</p>
                </div>

                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-purple-300" />
                    <p className="text-purple-300 text-sm">Submitted</p>
                  </div>
                  <p className="text-white font-semibold text-sm">
                    {new Date(selectedTicket.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Appeal Message */}
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <h4 className="text-white font-semibold mb-3">Appeal Message:</h4>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white whitespace-pre-wrap">{selectedTicket.message}</p>
                </div>
              </div>

              {/* Actions */}
              {selectedTicket.status === 'pending' && (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                  <h4 className="text-yellow-300 font-semibold mb-2">⚠️ Action Required</h4>
                  <p className="text-yellow-200 text-sm mb-4">
                    Review the user's appeal. You can approve and unban, or reject the appeal.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleUnban(selectedTicket._id, selectedTicket.userId)}
                      disabled={unbanning}
                      className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                        unbanning
                          ? 'bg-gray-500 cursor-not-allowed text-gray-300'
                          : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700'
                      }`}
                    >
                      {unbanning ? 'Processing...' : '✅ Approve & Unban'}
                    </button>
                    <button
                      onClick={() => setShowRejectModal(true)}
                      disabled={unbanning}
                      className="flex-1 py-3 rounded-lg font-semibold bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-600 hover:to-rose-700 transition-all"
                    >
                      ❌ Reject Appeal
                    </button>
                  </div>
                </div>
              )}

              {selectedTicket.status === 'resolved' && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                  <h4 className="text-green-300 font-semibold mb-2">✅ Resolved</h4>
                  <p className="text-green-200 text-sm">
                    {selectedTicket.rejectionNote 
                      ? `Appeal was rejected: ${selectedTicket.rejectionNote}`
                      : 'This appeal was approved and the user has been unbanned.'}
                  </p>
                  {selectedTicket.resolvedAt && (
                    <p className="text-green-300 text-xs mt-2">
                      Resolved on: {new Date(selectedTicket.resolvedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-white/10">
              <button
                onClick={() => setSelectedTicket(null)}
                className="w-full py-3 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Appeal Modal */}
      {showRejectModal && selectedTicket && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl border border-red-500/30 max-w-lg w-full">
            <div className="p-6 border-b border-white/10 bg-red-500/10">
              <h3 className="text-2xl font-bold text-white">Reject Appeal</h3>
              <p className="text-red-300 text-sm mt-2">
                User: {selectedTicket.userName} ({selectedTicket.userEmail})
              </p>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <p className="text-red-300 text-sm mb-2">⚠️ This will:</p>
                <ul className="text-red-200 text-sm space-y-1 ml-4">
                  <li>• Mark the appeal as resolved (rejected)</li>
                  <li>• User remains banned</li>
                  <li>• They can submit a new appeal if desired</li>
                </ul>
              </div>

              <div>
                <label className="text-purple-300 text-sm mb-2 block">
                  Rejection Note (Optional - for your records)
                </label>
                <textarea
                  value={rejectionNote}
                  onChange={(e) => setRejectionNote(e.target.value)}
                  placeholder="e.g., Insufficient explanation, repeated offense, etc."
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                  rows="3"
                  maxLength={500}
                />
                <p className="text-purple-400 text-xs mt-1">
                  {rejectionNote.length}/500 characters (for admin reference only)
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectionNote('');
                  }}
                  disabled={rejecting}
                  className="flex-1 py-3 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-all font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRejectAppeal}
                  disabled={rejecting}
                  className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                    rejecting
                      ? 'bg-gray-500 cursor-not-allowed text-gray-300'
                      : 'bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-600 hover:to-rose-700'
                  }`}
                >
                  {rejecting ? 'Processing...' : 'Confirm Rejection'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}