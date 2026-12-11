const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config/config');
const ApiResponse = require('../utils/apiResponse');

const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn
  });
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return ApiResponse.error(res, 'An account with this email address already exists', 400, 'USER_EXISTS');
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: role || 'analyst',
      lastLogin: new Date()
    });

    const token = generateToken(user._id, user.role);

    return ApiResponse.success(
      res,
      {
        user: user.toJSON(),
        token
      },
      'Account created successfully',
      201
    );
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return ApiResponse.error(res, 'Invalid email or password credentials', 401, 'INVALID_CREDENTIALS');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return ApiResponse.error(res, 'Invalid email or password credentials', 401, 'INVALID_CREDENTIALS');
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id, user.role);

    return ApiResponse.success(
      res,
      {
        user: user.toJSON(),
        token
      },
      'Logged in successfully'
    );
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    return ApiResponse.success(res, { user: req.user }, 'User profile retrieved');
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res) => {
  return ApiResponse.success(res, null, 'Logged out successfully');
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    if (name) {
      user.name = name;
    }

    if (newPassword) {
      if (!currentPassword) {
        return ApiResponse.error(res, 'Current password is required to set a new password', 400, 'PASSWORD_REQUIRED');
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return ApiResponse.error(res, 'Current password does not match', 400, 'PASSWORD_MISMATCH');
      }
      user.passwordHash = await User.hashPassword(newPassword);
    }

    await user.save();

    return ApiResponse.success(res, { user: user.toJSON() }, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  logout,
  updateProfile
};
