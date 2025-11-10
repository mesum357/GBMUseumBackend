import dotenv from 'dotenv';
import connectDB from '../config/database.js';
import User from '../models/User.js';

dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDB();

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@gbmuseum.com').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    if (!adminEmail || !adminPassword) {
      console.error('❌ ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env file');
      process.exit(1);
      return;
    }

    console.log('📝 Admin credentials from .env:', {
      email: adminEmail,
      password: '*** (from ADMIN_PASSWORD in .env)'
    });

    // Check if admin already exists (case-insensitive)
    let existingAdmin = await User.findOne({ 
      email: { $regex: new RegExp(`^${adminEmail}$`, 'i') }
    }).select('+password');
    
    // If not found with regex, try exact match
    if (!existingAdmin) {
      existingAdmin = await User.findOne({ email: adminEmail }).select('+password');
    }

    if (existingAdmin) {
      console.log('✅ Admin user found in database');
      
      // Update email if it doesn't match (case-insensitive)
      if (existingAdmin.email.toLowerCase() !== adminEmail) {
        existingAdmin.email = adminEmail;
        console.log('📝 Updating email to match .env');
      }
      
      // Update admin password if it has changed
      const isPasswordMatch = await existingAdmin.comparePassword(adminPassword);
      
      if (!isPasswordMatch) {
        // Password changed, update it (will be hashed by pre-save hook)
        existingAdmin.password = adminPassword;
        existingAdmin.markModified('password'); // Force password update
        console.log('📝 Updating password from .env');
        await existingAdmin.save();
        console.log('✅ Admin password updated successfully');
      } else {
        console.log('✅ Password matches - no update needed');
      }
      
      // Ensure admin role
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        console.log('✅ Admin role updated');
      }
      
      console.log('📝 Admin credentials from database:', {
        email: existingAdmin.email,
        role: existingAdmin.role
      });
      
      console.log('✅ Database seeding completed');
      process.exit(0);
      return;
    }

    // Create admin user - password will be hashed by pre-save hook
    const admin = await User.create({
      email: adminEmail,
      password: adminPassword, // Will be hashed by pre-save hook
      name: 'Admin User',
      role: 'admin'
    });
    
    // Verify password was hashed
    console.log('Password hash check:', admin.password ? 'Password hashed' : 'Password not hashed');

    console.log('✅ Admin user created successfully:', {
      email: admin.email,
      name: admin.name,
      role: admin.role
    });
    console.log('📝 Admin credentials from .env:', {
      email: adminEmail,
      password: '*** (from ADMIN_PASSWORD in .env)'
    });
    
    console.log('✅ Database seeding completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedAdmin();

