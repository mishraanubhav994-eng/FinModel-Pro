const ApiResponse = require('../utils/apiResponse');

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.error(res, 'Authentication required', 401, 'UNAUTHORIZED');
    }

    if (!roles.includes(req.user.role)) {
      return ApiResponse.error(res, 'Access denied: insufficient privileges', 403, 'FORBIDDEN');
    }

    next();
  };
};

module.exports = authorize;
