const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authMiddleware');
const { getSettings, updateProfile, changePassword } = require('../controllers/settingsController');

router.use(authenticate);

router.get('/', getSettings);
router.put('/profile', updateProfile);
router.put('/password', changePassword);

module.exports = router;
