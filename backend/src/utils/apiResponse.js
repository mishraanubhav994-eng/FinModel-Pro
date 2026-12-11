/**
 * Standard API Response envelope
 */
class ApiResponse {
  static success(res, data = null, message = 'Operation successful', statusCode = 200, meta = {}) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      meta: {
        timestamp: new Date().toISOString(),
        ...meta
      }
    });
  }

  static error(res, message = 'Internal Server Error', statusCode = 500, code = 'SERVER_ERROR', details = null) {
    return res.status(statusCode).json({
      success: false,
      error: {
        code,
        message,
        details
      },
      meta: {
        timestamp: new Date().toISOString()
      }
    });
  }
}

module.exports = ApiResponse;
