import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import User from '../models/User.js';
import JWT_CONFIG from './jwt.js';

const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: JWT_CONFIG.secret,
  passReqToCallback: false
};

// Debug token extraction
const extractToken = ExtractJwt.fromAuthHeaderAsBearerToken();
console.log('🔐 Passport JWT Strategy initialized');
console.log('📝 JWT Secret:', JWT_CONFIG.secret.substring(0, 10) + '...');

// JWT Strategy
passport.use(
  new JwtStrategy(jwtOptions, async (payload, done) => {
    try {
      console.log('🔐 Passport JWT payload:', payload);
      
      if (!payload || !payload.id) {
        console.log('❌ Invalid payload: missing id');
        return done(null, false);
      }
      
      const user = await User.findById(payload.id).select('-password');
      
      if (user) {
        console.log('✅ User found:', user.email, 'Role:', user.role);
        return done(null, user);
      }
      
      console.log('❌ User not found for id:', payload.id);
      return done(null, false);
    } catch (error) {
      console.error('❌ Passport JWT error:', error);
      return done(error, false);
    }
  })
);

export default passport;

