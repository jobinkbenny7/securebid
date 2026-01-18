// src/app/seller/dashboard/page.js
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Package, DollarSign, TrendingUp, Eye, Plus, Settings, LogOut, BarChart3 } from 'lucide-react';

export default function SellerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    // In a real app, fetch user data from API
    setUser({
      name: 'Jane Seller',
      email: 'seller@example.com',
    });
  }, []);

  const handleLogout = () => {
    document.cookie = 'token=; Max-Age=0; path=/;';
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-rose-900">
      {/* Navigation Header */}
      <nav className="bg-black/30 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">SecureBid</h1>
                <p className="text-xs text-purple-300">Seller Portal</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button className="hidden md:flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-2 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition-all transform hover:scale-105">
                <Plus className="w-5 h-5" />
                List Item
              </button>
              
              <div className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">JS</span>
                </div>
                <span className="text-white font-medium hidden md:block">
                  {user?.name || 'Seller'}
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
        <div className="bg-gradient-to-r from-purple-500/20 to-pink-600/20 backdrop-blur-lg rounded-3xl p-8 mb-8 border border-purple-500/30">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">
                Hello, {user?.name?.split(' ')[0] || 'Seller'}! 💼
              </h2>
              <p className="text-purple-200">Manage your listings and grow your business</p>
            </div>
            <BarChart3 className="w-16 h-16 text-yellow-400 animate-pulse" />
          </div>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-green-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <DollarSign className="w-8 h-8 text-green-400" />
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white mb-1">$12,450</p>
            <p className="text-purple-300 text-sm">Total Revenue</p>
            <p className="text-green-400 text-xs mt-2">+23% this month</p>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-purple-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <Package className="w-8 h-8 text-purple-400" />
              <span className="text-xs text-purple-300 font-semibold bg-purple-500/20 px-2 py-1 rounded">ACTIVE</span>
            </div>
            <p className="text-3xl font-bold text-white mb-1">18</p>
            <p className="text-purple-300 text-sm">Active Listings</p>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-blue-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <Eye className="w-8 h-8 text-blue-400" />
              <span className="text-blue-300 text-xl">👁️</span>
            </div>
            <p className="text-3xl font-bold text-white mb-1">2,341</p>
            <p className="text-purple-300 text-sm">Total Views</p>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-yellow-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <BarChart3 className="w-8 h-8 text-yellow-400" />
              <TrendingUp className="w-5 h-5 text-yellow-400" />
            </div>
            <p className="text-3xl font-bold text-white mb-1">34</p>
            <p className="text-purple-300 text-sm">Items Sold</p>
          </div>
        </div>

        {/* Quick Actions & Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-lg rounded-2xl p-6 border border-green-500/30">
            <h3 className="text-xl font-bold text-white mb-4">Seller Tools</h3>
            <div className="space-y-3">
              <button className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition-all transform hover:scale-105 flex items-center justify-center gap-2">
                <Plus className="w-5 h-5" />
                Create New Listing
              </button>
              <button className="w-full bg-white/10 text-white py-3 px-4 rounded-xl font-semibold hover:bg-white/20 transition-all">
                View All Listings
              </button>
              <button className="w-full bg-white/10 text-white py-3 px-4 rounded-xl font-semibold hover:bg-white/20 transition-all">
                Sales Analytics
              </button>
              <button className="w-full bg-white/10 text-white py-3 px-4 rounded-xl font-semibold hover:bg-white/20 transition-all flex items-center justify-center gap-2">
                <Settings className="w-5 h-5" />
                Account Settings
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-lg rounded-2xl p-6 border border-purple-500/30">
            <h3 className="text-xl font-bold text-white mb-4">Recent Sales</h3>
            <div className="space-y-3">
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white font-semibold">Vintage Camera</p>
                  <span className="text-green-400 font-bold">$890.00</span>
                </div>
                <p className="text-purple-300 text-sm">Sold to: bidder@example.com</p>
                <p className="text-purple-400 text-xs mt-1">2 hours ago</p>
              </div>
              
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white font-semibold">Designer Watch</p>
                  <span className="text-green-400 font-bold">$1,250.00</span>
                </div>
                <p className="text-purple-300 text-sm">Sold to: john@example.com</p>
                <p className="text-purple-400 text-xs mt-1">1 day ago</p>
              </div>
              
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white font-semibold">Antique Vase</p>
                  <span className="text-green-400 font-bold">$675.00</span>
                </div>
                <p className="text-purple-300 text-sm">Sold to: mary@example.com</p>
                <p className="text-purple-400 text-xs mt-1">3 days ago</p>
              </div>
            </div>
          </div>
        </div>

        {/* Active Listings */}
        <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-white">Your Active Listings</h3>
            <button className="bg-white/10 text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-all text-sm font-semibold">
              View All
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="bg-white/5 rounded-xl overflow-hidden border border-white/10 hover:border-purple-500/50 transition-all group">
                <div className="h-48 bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                  <Package className="w-16 h-16 text-white/50 group-hover:scale-110 transition-transform" />
                </div>
                <div className="p-4">
                  <h4 className="text-white font-bold mb-2">Premium Product #{item}</h4>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-xs text-purple-300">Current Bid</p>
                      <p className="text-lg font-bold text-green-400">${(item * 320).toFixed(2)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-purple-300">Views</p>
                      <p className="text-sm font-bold text-blue-400">{item * 89}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 text-white py-2 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-700 transition-all text-sm">
                      Edit
                    </button>
                    <button className="flex-1 bg-white/10 text-white py-2 rounded-lg hover:bg-white/20 transition-all text-sm font-semibold">
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}