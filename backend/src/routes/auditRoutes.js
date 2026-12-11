const express = require('express');
const router = express.Router({ mergeParams: true });
const authenticate = require('../middleware/authMiddleware');
const {
  getProjectAuditLogs,
  getGlobalAuditLogs,
  revertToModelSnapshot
} = require('../controllers/auditController');

router.use(authenticate);

// Dynamic root handler: handles both /api/audit (global) and /api/projects/:id/audit-logs (project-specific)
router.get('/', (req, res, next) => {
  if (req.params.id) {
    return getProjectAuditLogs(req, res, next);
  }
  return getGlobalAuditLogs(req, res, next);
});

// Explicit project-level audit endpoints
router.get('/projects/:id', getProjectAuditLogs);
router.post('/projects/:id/revert/:modelId', revertToModelSnapshot);
router.post('/revert/:modelId', revertToModelSnapshot);

module.exports = router;
