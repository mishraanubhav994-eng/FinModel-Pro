const express = require('express');
const router = express.Router({ mergeParams: true });
const authenticate = require('../middleware/authMiddleware');
const {
  saveMappings,
  getProjectFinancials,
  approveFinancials
} = require('../controllers/financialDataController');
const {
  getFilePreview,
  deleteFile
} = require('../controllers/fileController');

router.use(authenticate);

// Financial Data & Mappings routes
router.post('/mappings', saveMappings);
router.get('/financials', getProjectFinancials);
router.post('/financials/approve', approveFinancials);

// Direct file access routes
router.get('/preview/:fileId', getFilePreview);
router.delete('/:fileId', deleteFile);

module.exports = router;
