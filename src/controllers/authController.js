import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import JWT_CONFIG from '../config/jwt.js';

const generateToken = (userId, email, role = 'admin') => {
  return jwt.sign(
    { id: userId, email, role },
    JWT_CONFIG.secret,
    { expiresIn: JWT_CONFIG.expire }
  );
};

// Admin login using environment variables
export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
      return;
    }

    // Get admin credentials from environment variables
    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.error('❌ Admin credentials not configured in environment variables');
      res.status(500).json({
        success: false,
        message: 'Admin credentials not configured'
      });
      return;
    }

    // Validate credentials against environment variables
    const inputEmail = email.toLowerCase().trim();
    
    if (inputEmail !== adminEmail || password !== adminPassword) {
      console.log('❌ Admin login failed: Invalid credentials for:', inputEmail);
      res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
      return;
    }

    console.log('✅ Admin login successful for:', adminEmail);

    // Generate token with admin role
    const token = generateToken('admin-env', adminEmail, 'admin');

    res.json({
      success: true,
      data: {
        user: {
          id: 'admin-env',
          email: adminEmail,
          name: 'Administrator',
          role: 'admin'
        },
        token
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    next(error);
  }
};

export const register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
      return;
    }

    // Create user
    const user = await User.create({
      email,
      password,
      name,
      role: 'user'
    });

    // Generate token
    const token = generateToken(user._id.toString(), user.email);

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role
        },
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      res.status(503).json({
        success: false,
        message: 'Database connection not available. Please check MongoDB connection.'
      });
      return;
    }

    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
      return;
    }

    // Check if user exists
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user) {
      console.log('Login attempt failed: User not found for email:', email);
      res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
      return;
    }

    // Check password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      console.log('Login attempt failed: Password mismatch for email:', email);
      res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
      return;
    }

    console.log('Login successful for user:', user.email, 'Role:', user.role);

    // Generate token - ensure id is a string
    const userId = user._id.toString();
    const token = generateToken(userId, user.email);
    
    console.log('✅ Token generated for user:', user.email);
    console.log('📝 Token payload would be:', { id: userId, email: user.email });

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role
        },
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    console.error('Error stack:', error.stack);
    next(error);
  }
};

