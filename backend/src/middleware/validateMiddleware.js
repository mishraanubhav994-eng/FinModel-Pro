const ApiResponse = require('../utils/apiResponse');

const validate = (schema) => (req, res, next) => {
  try {
    const validatedData = schema.parse(req.body);
    req.body = validatedData;
    next();
  } catch (error) {
    if (error.errors) {
      const formattedErrors = error.errors.map(err => ({
        field: err.path.join('.'),
        issue: err.message
      }));
      return ApiResponse.error(res, 'Validation failed', 400, 'VALIDATION_ERROR', formattedErrors);
    }
    return ApiResponse.error(res, 'Invalid request payload', 400, 'BAD_REQUEST');
  }
};

module.exports = validate;
