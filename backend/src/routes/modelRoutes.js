const express = require('express');
const router = express.Router({ mergeParams: true });
const authenticate = require('../middleware/authMiddleware');
const {
  generateThreeStatement,
  generateDCF,
  getDCF,
  getProjectModels,
  getModelById,
  getAssumptions,
  updateAssumptions
} = require('../controllers/modelController');
const {
  exportProjectWorkbook,
  getExportPreview
} = require('../controllers/exportController');
const {
  generateLBO,
  getLBO
} = require('../controllers/lboController');
const {
  getGlobalFinancialModels
} = require('../controllers/modelDirectoryController');

router.use(authenticate);

// Dynamic root: project-specific models vs. global models directory
router.get('/', (req, res, next) => {
  if (req.params.id) {
    return getProjectModels(req, res, next);
  }
  return getGlobalFinancialModels(req, res, next);
});

// Project-level model routes
router.post('/three-statement', generateThreeStatement);
router.post('/dcf', generateDCF);
router.get('/dcf', getDCF);
router.post('/lbo', generateLBO);
router.get('/lbo', getLBO);
router.get('/assumptions', getAssumptions);
router.put('/assumptions', updateAssumptions);
router.get('/export', exportProjectWorkbook);
router.post('/export', exportProjectWorkbook);
router.get('/export/preview', getExportPreview);

// Direct model access
router.get('/detail/:modelId', getModelById);

module.exports = router;
