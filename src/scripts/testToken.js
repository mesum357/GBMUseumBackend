import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import connectDB from '../config/database.js';
import User from '../models/User.js';
import JWT_CONFIG from '../config/jwt.js';

dotenv.config();

const testToken = async () => {
  try {
    await connectDB();

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@gbmuseum.com').toLowerCase().trim();

    // Find admin user
    const user = await User.findOne({ email: adminEmail });

    if (!user) {
      console.log('❌ Admin user not found');
      process.exit(1);
      return;
    }

    console.log('✅ Admin user found:', user.email);
    console.log('📝 User ID:', user._id);
    console.log('📝 User ID type:', typeof user._id);
    console.log('📝 User ID toString:', user._id.toString());

    // Generate token like in login
    const userId = user._id.toString();
    const token = jwt.sign(
      { id: userId, email: user.email },
      JWT_CONFIG.secret,
      { expiresIn: JWT_CONFIG.expire }
    );

    console.log('\n📝 Generated token:', token.substring(0, 50) + '...');
    console.log('📝 JWT Secret:', JWT_CONFIG.secret.substring(0, 10) + '...');

    // Decode token (without verification)
    const decoded = jwt.decode(token);
    console.log('\n📝 Decoded token payload:', decoded);

    // Verify token
    try {
      const verified = jwt.verify(token, JWT_CONFIG.secret);
      console.log('✅ Token verification successful');
      console.log('📝 Verified payload:', verified);
    } catch (error) {
      console.error('❌ Token verification failed:', error.message);
    }

    // Test with Passport-style verification
    console.log('\n📝 Testing Passport-style user lookup...');
    const foundUser = await User.findById(decoded.id).select('-password');
    if (foundUser) {
      console.log('✅ User found by ID:', foundUser.email);
    } else {
      console.log('❌ User not found by ID:', decoded.id);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

testToken();

