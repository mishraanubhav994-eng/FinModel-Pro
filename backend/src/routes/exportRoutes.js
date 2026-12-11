const express = require('express');
const router = express.Router({ mergeParams: true });
const authenticate = require('../middleware/authMiddleware');
const {
  exportProjectWorkbook,
  getExportPreview
} = require('../controllers/exportController');

router.use(authenticate);

// Export preview & stream endpoints
router.get('/preview', getExportPreview);
router.get('/', exportProjectWorkbook);
router.post('/', exportProjectWorkbook);

module.exports = router;
