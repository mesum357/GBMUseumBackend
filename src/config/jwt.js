import dotenv from 'dotenv';

// Load environment variables first
dotenv.config();

// JWT Configuration
export const JWT_CONFIG = {
  secret: process.env.JWT_SECRET || 'default-secret',
  expire: process.env.JWT_EXPIRE || '7d'
};

// Log the secret being used (first 10 chars only for security)
console.log('🔐 JWT Config initialized');
console.log('📝 JWT Secret:', JWT_CONFIG.secret.substring(0, 10) + '...');
console.log('⏰ JWT Expire:', JWT_CONFIG.expire);

export default JWT_CONFIG;

