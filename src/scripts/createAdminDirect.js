import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

dotenv.config();

const createAdminDirect = async () => {
  try {
    // Connect to MongoDB - fix database name case
    let mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gb-museum';
    
    // Fix database name case - MongoDB Atlas has GBMuseum, not gbmuseum
    if (mongoURI.includes('mongodb.net') || mongoURI.includes('mongodb+srv')) {
      // Replace any lowercase database name with GBMuseum
      mongoURI = mongoURI.replace(/\/[^\/]+$/, '/GBMuseum');
      console.log('📝 Using database name: GBMuseum');
    }
    
    const conn = await mongoose.connect(mongoURI);
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📝 Database: ${conn.connection.name}`);

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@gbmuseum.com').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    if (!adminEmail || !adminPassword) {
      console.error('❌ ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env file');
      process.exit(1);
      return;
    }

    console.log('📝 Admin credentials from .env:', {
      email: adminEmail,
      password: '***'
    });

    // Use existing User model or create one
    let User;
    if (mongoose.models.User) {
      User = mongoose.models.User;
    } else {
      const UserSchema = new mongoose.Schema({
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, required: true },
        name: { type: String, required: true, trim: true },
        role: { type: String, enum: ['admin', 'user'], default: 'user' }
      }, { timestamps: true });
      
      User = mongoose.model('User', UserSchema);
    }
    
    // Use the existing collection directly
    const UserCollection = mongoose.connection.collection('users');

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    // Check if admin exists using collection directly
    let admin = await UserCollection.findOne({ email: adminEmail });

    if (admin) {
      console.log('✅ Admin user found');
      
      // Update password and role
      await UserCollection.updateOne(
        { email: adminEmail },
        { 
          $set: { 
            password: hashedPassword,
            role: 'admin',
            email: adminEmail,
            name: admin.name || 'Admin User',
            updatedAt: new Date()
          }
        }
      );
      
      console.log('✅ Admin user updated successfully');
      
      // Get updated admin
      admin = await UserCollection.findOne({ email: adminEmail });
    } else {
      // Create new admin using collection directly
      await UserCollection.insertOne({
        email: adminEmail,
        password: hashedPassword,
        name: 'Admin User',
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      console.log('✅ Admin user created successfully');
      
      // Get created admin
      admin = await UserCollection.findOne({ email: adminEmail });
    }

    console.log('📝 Admin credentials:', {
      email: admin.email,
      role: admin.role,
      name: admin.name
    });

    // Verify password
    const isMatch = await bcrypt.compare(adminPassword, admin.password);
    console.log('✅ Password verification:', isMatch ? 'PASSED' : 'FAILED');

    console.log('✅ Database seeding completed');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
};

createAdminDirect();

