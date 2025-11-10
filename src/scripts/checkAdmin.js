import dotenv from 'dotenv';
import connectDB from '../config/database.js';
import User from '../models/User.js';

dotenv.config();

const checkAdmin = async () => {
  try {
    await connectDB();

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@gbmuseum.com').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    console.log('Checking admin user...');
    console.log('Email from .env:', adminEmail);
    console.log('Password from .env:', adminPassword ? '***' : 'NOT SET');

    // Check if admin exists
    const admin = await User.findOne({ email: adminEmail }).select('+password');

    if (!admin) {
      console.log('❌ Admin user NOT FOUND');
      console.log('Please run: node src/scripts/seedDatabase.js');
      process.exit(1);
      return;
    }

    console.log('✅ Admin user found:', {
      email: admin.email,
      role: admin.role,
      name: admin.name
    });

    // Test password
    const isMatch = await admin.comparePassword(adminPassword);
    
    if (isMatch) {
      console.log('✅ Password matches!');
      console.log('📝 You can login with:');
      console.log('   Email:', adminEmail);
      console.log('   Password:', adminPassword ? '*** (from .env)' : 'NOT SET');
    } else {
      console.log('❌ Password does NOT match');
      console.log('📝 Run seed script to update password:');
      console.log('   node src/scripts/seedDatabase.js');
    }

    process.exit(isMatch ? 0 : 1);
  } catch (error) {
    console.error('❌ Error checking admin:', error);
    process.exit(1);
  }
};

checkAdmin();

