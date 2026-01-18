'use client';

import { useRouter } from 'next/navigation';
import { Gavel } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-3xl shadow-2xl mb-6">
          <Gavel className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-6xl font-bold text-white mb-4">SecureBid</h1>
        <p className="text-purple-200 text-xl mb-8">Your Trusted Bidding Platform</p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => router.push('/login')}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all"
          >
            Sign In
          </button>
          <button
            onClick={() => router.push('/register')}
            className="bg-white/10 backdrop-blur-lg text-white px-8 py-3 rounded-xl font-bold hover:bg-white/20 transition-all border border-white/20"
          >
            Register
          </button>
        </div>
      </div>
    </div>
  );
}