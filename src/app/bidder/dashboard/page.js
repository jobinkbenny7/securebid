// src/app/bidder/dashboard/page.js
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Gavel, TrendingUp, Clock, Trophy, Heart, Bell, LogOut } from 'lucide-react';

export default function BidderDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    // In a real app, fetch user data from API
    // For now, we'll use placeholder data
    setUser({
      name: 'John Bidder',
      email: 'bidder@example.com',
    });
  }, []);

  const handleLogout = () => {
    // Clear cookies and redirect to login
    document.cookie = 'token=; Max-Age=0; path=/;';
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900">
      {/* Navigation Header */}
      <nav className="bg-black/30 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
                <Gavel className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">SecureBid</h1>
                <p className="text-xs text-blue-300">Bidder Portal</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-all relative">
                <Bell className="w-5 h-5 text-white" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">3</span>
              </button>
              
              <div className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-2">
                <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">JB</span>
                </div>
                <span className="text-white font-medium hidden md:block">
                  {user?.name || 'Bidder'}
                </span>
              </div>
              
              <button
                onClick={handleLogout}
                className="p-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-all"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-cyan-500/20 to-blue-600/20 backdrop-blur-lg rounded-3xl p-8 mb-8 border border-cyan-500/30">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">
                Welcome back, {user?.name?.split(' ')[0] || 'Bidder'}! 🎉
              </h2>
              <p className="text-cyan-200">Ready to win some amazing auctions today?</p>
            </div>
            <Trophy className="w-16 h-16 text-yellow-400 animate-bounce" />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-cyan-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <Gavel className="w-8 h-8 text-cyan-400" />
              <span className="text-xs text-cyan-300 font-semibold bg-cyan-500/20 px-2 py-1 rounded">ACTIVE</span>
            </div>
            <p className="text-3xl font-bold text-white mb-1">12</p>
            <p className="text-purple-300 text-sm">Active Bids</p>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-green-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <Trophy className="w-8 h-8 text-green-400" />
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white mb-1">8</p>
            <p className="text-purple-300 text-sm">Auctions Won</p>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-yellow-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <Clock className="w-8 h-8 text-yellow-400" />
              <span className="text-xs text-yellow-300 font-semibold bg-yellow-500/20 px-2 py-1 rounded">LIVE</span>
            </div>
            <p className="text-3xl font-bold text-white mb-1">5</p>
            <p className="text-purple-300 text-sm">Watching</p>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-pink-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <Heart className="w-8 h-8 text-pink-400" />
              <span className="text-pink-300 text-2xl">♥</span>
            </div>
            <p className="text-3xl font-bold text-white mb-1">24</p>
            <p className="text-purple-300 text-sm">Favorites</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-lg rounded-2xl p-6 border border-purple-500/30">
            <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-cyan-600 hover:to-blue-700 transition-all transform hover:scale-105">
                Browse Auctions
              </button>
              <button className="w-full bg-white/10 text-white py-3 px-4 rounded-xl font-semibold hover:bg-white/20 transition-all">
                View My Bids
              </button>
              <button className="w-full bg-white/10 text-white py-3 px-4 rounded-xl font-semibold hover:bg-white/20 transition-all">
                Payment Methods
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-lg rounded-2xl p-6 border border-blue-500/30">
            <h3 className="text-xl font-bold text-white mb-4">Recent Activity</h3>
            <div className="space-y-3">
              <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                <p className="text-white font-medium text-sm">You placed a bid on "Vintage Watch"</p>
                <p className="text-purple-300 text-xs mt-1">2 hours ago</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                <p className="text-white font-medium text-sm">You won "Antique Lamp"</p>
                <p className="text-purple-300 text-xs mt-1">1 day ago</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                <p className="text-white font-medium text-sm">Payment authorized for $450</p>
                <p className="text-purple-300 text-xs mt-1">2 days ago</p>
              </div>
            </div>
          </div>
        </div>

        {/* Featured Auctions */}
        <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <h3 className="text-2xl font-bold text-white mb-6">Live Auctions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="bg-white/5 rounded-xl overflow-hidden border border-white/10 hover:border-cyan-500/50 transition-all group">
                <div className="h-48 bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                  <Gavel className="w-16 h-16 text-white/50 group-hover:scale-110 transition-transform" />
                </div>
                <div className="p-4">
                  <h4 className="text-white font-bold mb-2">Premium Item #{item}</h4>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-xs text-purple-300">Current Bid</p>
                      <p className="text-lg font-bold text-cyan-400">${(item * 250).toFixed(2)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-purple-300">Time Left</p>
                      <p className="text-sm font-bold text-yellow-400">2h 34m</p>
                    </div>
                  </div>
                  <button className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-2 rounded-lg font-semibold hover:from-cyan-600 hover:to-blue-700 transition-all">
                    Place Bid
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}