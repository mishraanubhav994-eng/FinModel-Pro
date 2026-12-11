const User = require('../models/User');
const bcrypt = require('bcryptjs');
const ApiResponse = require('../utils/apiResponse');

/**
 * Returns current analyst/admin user settings and platform preferences
 */
const getSettings = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-passwordHash');
    if (!user) {
      return ApiResponse.error(res, 'User not found', 404, 'NOT_FOUND');
    }

    const preferences = {
      defaultCurrency: 'USD',
      numberFormat: 'accounting', // 'accounting' ($#,##0), 'standard'
      decimalPrecision: 'Decimal.js Arbitrary-Scale (Enforced)',
      theme: 'Forest Green & Sand Beige Institutional',
      timeZone: 'UTC',
      lastLogin: user.lastLogin || user.updatedAt
    };

    return ApiResponse.success(
      res,
      {
        user,
        preferences
      },
      'User settings and preferences retrieved'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Updates user profile name and preferences
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || name.trim().length === 0) {
      return ApiResponse.error(res, 'Name cannot be empty', 400, 'VALIDATION_ERROR');
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return ApiResponse.error(res, 'User not found', 404, 'NOT_FOUND');
    }

    user.name = name.trim();
    await user.save();

    return ApiResponse.success(
      res,
      { user: { _id: user._id, name: user.name, email: user.email, role: user.role } },
      'Profile updated successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Changes user password with secure bcrypt verification
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return ApiResponse.error(res, 'Both current and new password are required', 400, 'VALIDATION_ERROR');
    }

    if (newPassword.length < 8) {
      return ApiResponse.error(res, 'New password must be at least 8 characters long', 400, 'VALIDATION_ERROR');
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return ApiResponse.error(res, 'User not found', 404, 'NOT_FOUND');
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return ApiResponse.error(res, 'Current password is incorrect', 400, 'INVALID_CREDENTIALS');
    }

    user.passwordHash = await User.hashPassword(newPassword);
    await user.save();

    return ApiResponse.success(res, null, 'Password updated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSettings,
  updateProfile,
  changePassword
};
