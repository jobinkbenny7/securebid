// src/app/login/page.js
'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { Eye, EyeOff, Lock, Mail, Shield, ArrowRight, Gavel } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [userType, setUserType] = useState('bidder');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [isBanned, setIsBanned] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportMessage, setSupportMessage] = useState('');
  const [supportLoading, setSupportLoading] = useState(false);
  const [supportSuccess, setSupportSuccess] = useState(false);

  // Check for OAuth errors
  useState(() => {
    const error = searchParams.get('error');
    const emailParam = searchParams.get('email');
    
    if (emailParam) {
      setEmail(emailParam); // Pre-fill email for Google users
    }
    
    if (error === 'banned') {
      const reason = searchParams.get('reason');
      setApiError(`Your account has been banned. ${reason ? `Reason: ${reason}` : ''}`);
      setIsBanned(true);
    } else if (error === 'banned_email') {
      setApiError('This email has been banned from creating accounts.');
      setIsBanned(true);
    } else if (error === 'pending') {
      setApiError('Your account is pending approval. Please wait for admin verification.');
    } else if (error === 'rejected') {
      const reason = searchParams.get('reason');
      setApiError(`Your account has been rejected. ${reason ? `Reason: ${reason}` : ''}`);
    } else if (error === 'auth_error') {
      setApiError('Authentication failed. Please try again.');
    }
  }, [searchParams]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    
    if (!validateForm()) return;
    
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, userType }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Check if user is banned
        if (response.status === 403 && data.error.includes('banned')) {
          setIsBanned(true);
        }
        throw new Error(data.error || 'Login failed');
      }

      // Redirect based on user type
      if (userType === 'bidder') {
        router.push('/bidder/dashboard');
      } else {
        router.push('/seller/dashboard');
      }
    } catch (error) {
      setApiError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSupportSubmit = async () => {
    if (supportMessage.trim().length < 10) {
      alert('Please enter at least 10 characters');
      return;
    }

    // Get email from form or from error params (for Google users)
    const emailToUse = email || searchParams.get('email') || '';
    
    if (!emailToUse) {
      alert('Please enter your email address first');
      return;
    }

    setSupportLoading(true);
    try {
      const response = await fetch('/api/support/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailToUse,
          userType: userType || 'bidder', // Default to bidder if not set
          message: supportMessage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit appeal');
      }

      setSupportSuccess(true);
      setTimeout(() => {
        setShowSupportModal(false);
        setSupportMessage('');
        setSupportSuccess(false);
      }, 3000);
    } catch (error) {
      alert(error.message);
    } finally {
      setSupportLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signIn('google', {
        callbackUrl: '/bidder/dashboard',
        redirect: true,
      });
    } catch (error) {
      console.error('Google sign-in error:', error);
      setApiError('Google sign-in failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 -top-48 -left-48 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute w-96 h-96 -bottom-48 -right-48 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-700"></div>
        <div className="absolute w-96 h-96 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl shadow-2xl mb-4 transform hover:scale-110 transition-transform duration-300">
            <Gavel className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">SecureBid</h1>
          <p className="text-purple-200">Your Trusted Bidding Platform</p>
        </div>

        {/* Main Card */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
            <p className="text-purple-200 text-sm">Sign in to continue your bidding journey</p>
          </div>

          {/* User Type Selector */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => setUserType('bidder')}
              className={`p-4 rounded-xl font-semibold transition-all duration-300 ${
                userType === 'bidder'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg scale-105'
                  : 'bg-white/5 text-purple-200 hover:bg-white/10'
              }`}
            >
              <Shield className="w-5 h-5 mx-auto mb-1" />
              Bidder
            </button>
            <button
              type="button"
              onClick={() => setUserType('seller')}
              className={`p-4 rounded-xl font-semibold transition-all duration-300 ${
                userType === 'seller'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg scale-105'
                  : 'bg-white/5 text-purple-200 hover:bg-white/10'
              }`}
            >
              <Lock className="w-5 h-5 mx-auto mb-1" />
              Seller
            </button>
          </div>

          {apiError && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
              <p className="text-red-200 text-sm">{apiError}</p>
              {isBanned && (
                <button
                  onClick={() => setShowSupportModal(true)}
                  className="mt-2 text-cyan-300 hover:text-cyan-200 underline text-sm font-semibold"
                >
                  Contact Support to Appeal Ban
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Input */}
            <div>
              <label className="block text-purple-100 text-sm font-medium mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-300" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: '' });
                  }}
                  placeholder="your.email@example.com"
                  className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-300"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-300">{errors.email}</p>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-purple-100 text-sm font-medium mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-300" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: '' });
                  }}
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-purple-300 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-300">{errors.password}</p>
              )}
            </div>

            {/* Forgot Password */}
            <div className="text-right">
              <button
                type="button"
                className="text-sm text-cyan-300 hover:text-cyan-200 transition-colors"
              >
                Forgot Password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-xl font-bold text-white shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 ${
                loading
                  ? 'bg-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105'
              }`}
            >
              {loading ? (
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-white/20"></div>
            <span className="text-purple-300 text-sm">or</span>
            <div className="flex-1 h-px bg-white/20"></div>
          </div>

          {/* Google Sign In */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-3 bg-white hover:bg-gray-100 text-gray-800 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-3 shadow-lg"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-purple-200 text-sm">
              Don't have an account?{' '}
              <button
                onClick={() => router.push('/register')}
                className="text-cyan-300 hover:text-cyan-200 font-semibold transition-colors"
              >
                Register Now
              </button>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-purple-300 text-xs mt-6">
          Protected by enterprise-grade security
        </p>
      </div>

      {/* Support Modal for Banned Users */}
      {showSupportModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl border border-cyan-500/30 max-w-md w-full">
            <div className="p-6 border-b border-white/10">
              <h3 className="text-2xl font-bold text-white">Appeal Ban</h3>
              <p className="text-purple-300 text-sm mt-2">
                Explain why your account should be reinstated
              </p>
            </div>
            <div className="p-6">
              {supportSuccess ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-green-300 font-semibold mb-2">Appeal Submitted!</p>
                  <p className="text-purple-300 text-sm">
                    Our admin team will review your appeal shortly.
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-4">
                    <label className="block text-purple-300 text-sm mb-2">
                      Your Message (min 10 characters)
                    </label>
                    <textarea
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                      placeholder="Explain why you believe your ban should be lifted..."
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-cyan-400 resize-none"
                      rows="6"
                      maxLength={1000}
                    />
                    <p className="text-purple-400 text-xs mt-1">
                      {supportMessage.length}/1000 characters
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setShowSupportModal(false);
                        setSupportMessage('');
                      }}
                      className="flex-1 py-3 bg-white/5 text-white rounded-xl hover:bg-white/10 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSupportSubmit}
                      disabled={supportLoading || supportMessage.trim().length < 10}
                      className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
                        supportLoading || supportMessage.trim().length < 10
                          ? 'bg-gray-500 cursor-not-allowed text-gray-300'
                          : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700'
                      }`}
                    >
                      {supportLoading ? 'Submitting...' : 'Submit Appeal'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}