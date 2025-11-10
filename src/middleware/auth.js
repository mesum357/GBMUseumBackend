import passport from '../config/passport.js';

// Passport JWT authentication middleware
export const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    console.log('❌ No token provided in request');
    return res.status(401).json({
      success: false,
      message: 'Unauthorized - No token provided'
    });
  }
  
  console.log('🔐 Authenticating request with token:', token.substring(0, 20) + '...');
  
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err) {
      console.error('❌ Passport authentication error:', err);
      return res.status(500).json({
        success: false,
        message: 'Authentication error'
      });
    }

    if (!user) {
      console.log('❌ Authentication failed - invalid or expired token');
      console.log('Info:', info);
      return res.status(401).json({
        success: false,
        message: 'Unauthorized - Invalid or expired token'
      });
    }

    console.log('✅ Authentication successful for user:', user.email);
    req.user = user;
    next();
  })(req, res, next);
};

// Middleware to check if user is admin
export const requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Forbidden - Admin access required'
    });
  }
};
