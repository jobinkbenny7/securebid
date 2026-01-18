// src/app/api/auth/[...nextauth]/route.js
import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { sendRegistrationEmail } from '@/lib/emailService';

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      try {
        await connectDB();

        // Check if user exists
        const existingUser = await User.findOne({
          email: user.email,
          userType: 'bidder', // Default to bidder for Google signups
          authProvider: 'google',
        });

        if (existingUser) {
          // Check if user is banned
          if (existingUser.status === 'banned') {
            return `/login?error=banned&email=${encodeURIComponent(user.email)}&reason=${encodeURIComponent(existingUser.banReason || 'Account banned')}`;
          }

          // Check if user is pending or rejected
          if (existingUser.status === 'pending') {
            return '/login?error=pending';
          }

          if (existingUser.status === 'rejected') {
            return `/login?error=rejected&reason=${encodeURIComponent(existingUser.rejectionReason || '')}`;
          }

          // Update last login
          existingUser.lastLogin = new Date();
          await existingUser.save();

          // Allow sign in
          return true;
        }

        // Check if email is banned (any account type)
        const bannedUser = await User.findOne({
          email: user.email,
          status: 'banned',
        });

        if (bannedUser) {
          return `/login?error=banned_email&email=${encodeURIComponent(user.email)}`;
        }

        // Create new user - pending approval
        const newUser = await User.create({
          email: user.email,
          fullName: user.name,
          phone: 'N/A', // Google doesn't provide phone
          password: 'GOOGLE_AUTH', // Not used for Google auth
          userType: 'bidder', // Default type
          authProvider: 'google',
          googleId: account.providerAccountId,
          status: 'pending', // Needs admin approval
          governmentId: {
            filename: 'Google OAuth - No document',
            encryptedData: null,
            uploadedAt: new Date(),
          },
        });

        // Send registration email
        try {
          await sendRegistrationEmail(
            newUser.email,
            newUser.fullName,
            newUser.userType
          );
          console.log('✅ Registration email sent for Google signup:', newUser.email);
        } catch (emailError) {
          console.error('⚠️ Failed to send registration email:', emailError);
        }

        // Redirect to pending page
        return '/login?error=pending';
      } catch (error) {
        console.error('Error in signIn callback:', error);
        return '/login?error=auth_error';
      }
    },
    async jwt({ token, user, account }) {
      if (user) {
        await connectDB();
        const dbUser = await User.findOne({
          email: user.email,
          authProvider: 'google',
        });
        
        if (dbUser) {
          token.userId = dbUser._id.toString();
          token.userType = dbUser.userType;
          token.status = dbUser.status;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.userId;
        session.user.userType = token.userType;
        session.user.status = token.status;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };