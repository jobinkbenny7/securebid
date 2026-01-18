// src/app/admin/dashboard/page.js
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, XCircle, Clock, Users, Shield, Eye, Download, Ban, UserX, MessageSquare } from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [userTypeFilter, setUserTypeFilter] = useState('all'); // all, bidder, seller
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [banReason, setBanReason] = useState('');
  const [showBanModal, setShowBanModal] = useState(false);
  const [userToBan, setUserToBan] = useState(null);
  const [supportTickets, setSupportTickets] = useState([]);

  useEffect(() => {
    fetchUsers();
    fetchSupportTickets();
  }, [filter]);

  const fetchSupportTickets = async () => {
    try {
      const response = await fetch('/api/admin/support/tickets?status=pending');
      const data = await response.json();
      setSupportTickets(data.tickets || []);
    } catch (error) {
      console.error('Error fetching support tickets:', error);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/users?status=${filter}`);
      const data = await response.json();
      setUsers(data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (userId, action) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          rejectionReason: action === 'reject' ? rejectionReason : undefined,
        }),
      });

      if (response.ok) {
        fetchUsers();
        setSelectedUser(null);
        setRejectionReason('');
      }
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const handleBan = async () => {
    if (!userToBan) return;

    try {
      const response = await fetch(`/api/admin/users/${userToBan._id}/ban`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ banReason }),
      });

      if (response.ok) {
        fetchUsers();
        setShowBanModal(false);
        setUserToBan(null);
        setBanReason('');
        if (selectedUser && selectedUser._id === userToBan._id) {
          setSelectedUser(null);
        }
      }
    } catch (error) {
      console.error('Error banning user:', error);
    }
  };

  const stats = {
    pending: users.filter(u => u.status === 'pending').length,
    approved: users.filter(u => u.status === 'approved').length,
    rejected: users.filter(u => u.status === 'rejected').length,
    banned: users.filter(u => u.status === 'banned').length,
  };

  const filteredUsers = userTypeFilter === 'all' 
    ? users 
    : users.filter(u => u.userType === userTypeFilter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="bg-black/30 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <Shield className="w-8 h-8 text-yellow-400" />
                Admin Dashboard
              </h1>
              <p className="text-purple-300 mt-1">Manage user verifications</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/admin/support')}
                className="flex items-center gap-2 px-4 py-2 bg-cyan-500/20 text-cyan-300 rounded-lg hover:bg-cyan-500/30 transition-all border border-cyan-500/30"
              >
                <MessageSquare className="w-5 h-5" />
                <span className="font-semibold">Support Tickets</span>
                {stats.pending > 0 && (
                  <span className="bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {stats.pending}
                  </span>
                )}
              </button>
              <div className="bg-green-500/20 px-4 py-2 rounded-lg border border-green-500/30">
                <span className="text-green-300 text-sm font-semibold">● Online</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-yellow-500/50 transition-all cursor-pointer"
               onClick={() => setFilter('pending')}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-medium">Pending Review</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.pending}</p>
              </div>
              <Clock className="w-12 h-12 text-yellow-400" />
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-green-500/50 transition-all cursor-pointer"
               onClick={() => setFilter('approved')}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-medium">Approved Users</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.approved}</p>
              </div>
              <CheckCircle className="w-12 h-12 text-green-400" />
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-red-500/50 transition-all cursor-pointer"
               onClick={() => setFilter('rejected')}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-medium">Rejected Users</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.rejected}</p>
              </div>
              <XCircle className="w-12 h-12 text-red-400" />
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-purple-500/50 transition-all cursor-pointer"
               onClick={() => setFilter('banned')}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-medium">Banned Users</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.banned}</p>
              </div>
              <Ban className="w-12 h-12 text-purple-400" />
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-3 mb-6">
          {['pending', 'approved', 'rejected', 'banned'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-3 rounded-xl font-semibold capitalize transition-all ${
                filter === status
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                  : 'bg-white/5 text-purple-300 hover:bg-white/10'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* User Type Filter */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setUserTypeFilter('all')}
            className={`px-6 py-2 rounded-lg font-semibold transition-all ${
              userTypeFilter === 'all'
                ? 'bg-cyan-500 text-white'
                : 'bg-white/5 text-purple-300 hover:bg-white/10'
            }`}
          >
            <Users className="w-4 h-4 inline mr-2" />
            All Users ({users.length})
          </button>
          <button
            onClick={() => setUserTypeFilter('bidder')}
            className={`px-6 py-2 rounded-lg font-semibold transition-all ${
              userTypeFilter === 'bidder'
                ? 'bg-blue-500 text-white'
                : 'bg-white/5 text-purple-300 hover:bg-white/10'
            }`}
          >
            🔨 Bidders ({users.filter(u => u.userType === 'bidder').length})
          </button>
          <button
            onClick={() => setUserTypeFilter('seller')}
            className={`px-6 py-2 rounded-lg font-semibold transition-all ${
              userTypeFilter === 'seller'
                ? 'bg-purple-500 text-white'
                : 'bg-white/5 text-purple-300 hover:bg-white/10'
            }`}
          >
            🏪 Sellers ({users.filter(u => u.userType === 'seller').length})
          </button>
        </div>

        {/* Users List */}
        <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center p-12">
              <Users className="w-16 h-16 text-purple-400 mx-auto mb-4" />
              <p className="text-purple-300">No {userTypeFilter !== 'all' ? userTypeFilter : ''} {filter} users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-purple-200">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-purple-200">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-purple-200">Type</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-purple-200">Auth</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-purple-200">Phone</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-purple-200">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-purple-200">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 text-white font-medium">{user.fullName}</td>
                      <td className="px-6 py-4 text-purple-300">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          user.userType === 'bidder' 
                            ? 'bg-blue-500/20 text-blue-300' 
                            : 'bg-purple-500/20 text-purple-300'
                        }`}>
                          {user.userType}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          user.authProvider === 'google'
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-gray-500/20 text-gray-300'
                        }`}>
                          {user.authProvider === 'google' ? (
                            <span className="flex items-center gap-1">
                              <svg className="w-3 h-3" viewBox="0 0 24 24">
                                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                              </svg>
                              Google
                            </span>
                          ) : (
                            '📧 Email'
                          )}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-purple-300">{user.phone}</td>
                      <td className="px-6 py-4 text-purple-300 text-sm">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => setSelectedUser(user)}
                            className="p-2 bg-blue-500/20 text-blue-300 rounded-lg hover:bg-blue-500/30 transition-all"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {filter === 'pending' && (
                            <>
                              <button
                                onClick={() => handleAction(user._id, 'approve')}
                                className="p-2 bg-green-500/20 text-green-300 rounded-lg hover:bg-green-500/30 transition-all"
                                title="Approve"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedUser(user);
                                  setRejectionReason('');
                                }}
                                className="p-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-all"
                                title="Reject"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {filter !== 'banned' && user.status !== 'banned' && (
                            <button
                              onClick={() => {
                                setUserToBan(user);
                                setShowBanModal(true);
                                setBanReason('');
                              }}
                              className="p-2 bg-purple-500/20 text-purple-300 rounded-lg hover:bg-purple-500/30 transition-all"
                              title="Ban User"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* User Detail Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl border border-white/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <h3 className="text-2xl font-bold text-white">User Details</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-purple-300 text-sm">Full Name</p>
                  <p className="text-white font-semibold">{selectedUser.fullName}</p>
                </div>
                <div>
                  <p className="text-purple-300 text-sm">Email</p>
                  <p className="text-white font-semibold">{selectedUser.email}</p>
                </div>
                <div>
                  <p className="text-purple-300 text-sm">Phone</p>
                  <p className="text-white font-semibold">{selectedUser.phone}</p>
                </div>
                <div>
                  <p className="text-purple-300 text-sm">User Type</p>
                  <p className="text-white font-semibold capitalize">{selectedUser.userType}</p>
                </div>
                <div>
                  <p className="text-purple-300 text-sm">Auth Method</p>
                  <p className="text-white font-semibold capitalize">
                    {selectedUser.authProvider === 'google' ? (
                      <span className="flex items-center gap-2">
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        </svg>
                        Google OAuth
                      </span>
                    ) : (
                      '📧 Email/Password'
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-purple-300 text-sm">Status</p>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    selectedUser.status === 'approved' ? 'bg-green-500/20 text-green-300' :
                    selectedUser.status === 'rejected' ? 'bg-red-500/20 text-red-300' :
                    selectedUser.status === 'banned' ? 'bg-purple-500/20 text-purple-300' :
                    'bg-yellow-500/20 text-yellow-300'
                  }`}>
                    {selectedUser.status}
                  </span>
                </div>
                <div>
                  <p className="text-purple-300 text-sm">Registered</p>
                  <p className="text-white font-semibold">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              
              {selectedUser.governmentId && selectedUser.authProvider !== 'google' && (
                <div>
                  <p className="text-purple-300 text-sm mb-2">Government ID Document</p>
                  <div className="bg-white/5 rounded-lg p-4 border border-white/20">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-white font-medium">{selectedUser.governmentId.filename}</p>
                        <p className="text-purple-400 text-xs">
                          Uploaded: {new Date(selectedUser.governmentId.uploadedAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    
                    {selectedUser.governmentId.mimeType?.startsWith('image') ? (
                      <img 
                        src={`/api/admin/users/${selectedUser._id}/document`} 
                        alt="Government ID" 
                        className="w-full rounded-lg border border-white/20 max-h-96 object-contain bg-white/10"
                      />
                    ) : selectedUser.governmentId.mimeType === 'application/pdf' ? (
                      <div className="space-y-3">
                        <iframe
                          src={`/api/admin/users/${selectedUser._id}/document`}
                          className="w-full h-96 rounded-lg border border-white/20 bg-white"
                          title="Government ID PDF"
                        />
                        <a
                          href={`/api/admin/users/${selectedUser._id}/document`}
                          download={selectedUser.governmentId.filename}
                          className="flex items-center justify-center gap-2 w-full py-2 bg-blue-500/20 text-blue-300 rounded-lg hover:bg-blue-500/30 transition-all"
                        >
                          <Download className="w-4 h-4" />
                          Download PDF
                        </a>
                      </div>
                    ) : null}
                  </div>
                </div>
              )}

              {selectedUser.authProvider === 'google' && (
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <h4 className="text-blue-300 font-semibold mb-2 flex items-center gap-2">
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    </svg>
                    Google Account
                  </h4>
                  <p className="text-blue-200 text-sm">
                    This user registered using Google OAuth. No government ID document is required for Google signups.
                  </p>
                  <p className="text-blue-300 text-xs mt-2">
                    Google ID: {selectedUser.googleId || 'N/A'}
                  </p>
                </div>
              )}

              {filter === 'pending' && (
                <div className="space-y-3 pt-4">
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Rejection reason (optional)"
                    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    rows="3"
                  />
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleAction(selectedUser._id, 'approve')}
                      className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all"
                    >
                      Approve User
                    </button>
                    <button
                      onClick={() => handleAction(selectedUser._id, 'reject')}
                      className="flex-1 py-3 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-lg font-semibold hover:from-red-600 hover:to-rose-700 transition-all"
                    >
                      Reject User
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-white/10">
              <button
                onClick={() => setSelectedUser(null)}
                className="w-full py-3 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ban Modal */}
      {showBanModal && userToBan && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl border border-red-500/30 max-w-lg w-full">
            <div className="p-6 border-b border-white/10 bg-red-500/10">
              <div className="flex items-center gap-3">
                <UserX className="w-8 h-8 text-red-400" />
                <h3 className="text-2xl font-bold text-white">Ban User Account</h3>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <p className="text-red-300 font-semibold mb-2">⚠️ Warning: This action will:</p>
                <ul className="text-red-200 text-sm space-y-1 ml-4">
                  <li>• Immediately suspend the user's account</li>
                  <li>• Prevent them from logging in</li>
                  <li>• Block them from creating new accounts</li>
                  <li>• Send them a ban notification email</li>
                </ul>
              </div>

              <div>
                <p className="text-purple-300 mb-2">User to ban:</p>
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-white font-semibold">{userToBan.fullName}</p>
                  <p className="text-purple-300 text-sm">{userToBan.email}</p>
                  <p className="text-purple-400 text-xs capitalize">{userToBan.userType} Account</p>
                </div>
              </div>

              <div>
                <label className="text-purple-300 text-sm mb-2 block">Ban Reason (will be sent to user)</label>
                <textarea
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="Enter reason for banning this user..."
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                  rows="4"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowBanModal(false);
                    setUserToBan(null);
                    setBanReason('');
                  }}
                  className="flex-1 py-3 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-all font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBan}
                  className="flex-1 py-3 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-lg font-semibold hover:from-red-600 hover:to-rose-700 transition-all"
                >
                  Ban User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}