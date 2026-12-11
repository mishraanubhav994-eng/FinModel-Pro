const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authMiddleware');
const { getTemplates, createProjectFromTemplate } = require('../controllers/templateController');

router.use(authenticate);

router.get('/', getTemplates);
router.post('/apply', createProjectFromTemplate);

module.exports = router;
