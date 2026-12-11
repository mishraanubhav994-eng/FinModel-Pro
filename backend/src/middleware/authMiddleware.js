const jwt = require('jsonwebtoken');
const config = require('../config/config');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');

const authenticate = async (req, res, next) => {
  try {
    let token = null;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return ApiResponse.error(res, 'Authentication token missing or invalid', 401, 'UNAUTHORIZED');
    }

    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(decoded.id).select('-passwordHash');

    if (!user) {
      return ApiResponse.error(res, 'User associated with this token no longer exists', 401, 'USER_NOT_FOUND');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.error(res, 'Session has expired, please log in again', 401, 'TOKEN_EXPIRED');
    }
    return ApiResponse.error(res, 'Invalid authentication token', 401, 'INVALID_TOKEN');
  }
};

module.exports = authenticate;
