import mongoose from 'mongoose';

let isConnected = false;

const connectDB = async () => {
  try {
    if (isConnected) {
      console.log('✅ MongoDB already connected');
      return;
    }

    let mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gb-museum';
    
    // Fix database name case for MongoDB Atlas - use GBMuseum instead of gbmuseum
    if (mongoURI.includes('mongodb.net') || mongoURI.includes('mongodb+srv')) {
      mongoURI = mongoURI.replace(/\/[^\/]+$/, '/GBMuseum');
    }
    
    const conn = await mongoose.connect(mongoURI);
    
    isConnected = true;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
      isConnected = false;
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected');
      isConnected = false;
    });
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    console.log('⚠️  Server will continue without database connection. Please start MongoDB.');
    isConnected = false;
  }
};

export default connectDB;
export { isConnected };

