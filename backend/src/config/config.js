const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  port: process.env.PORT || 5001,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/finmodelpro',
  jwtSecret: process.env.JWT_SECRET || 'finmodelpro_jwt_fallback_secret_key_prod_grade_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173'
};
