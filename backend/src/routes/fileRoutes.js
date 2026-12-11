const express = require('express');
const router = express.Router({ mergeParams: true });
const authenticate = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
  uploadFile,
  getProjectFiles,
  getFilePreview,
  deleteFile
} = require('../controllers/fileController');

router.use(authenticate);

// Project-scoped file routes
router.post('/upload', upload.single('file'), uploadFile);
router.get('/files', getProjectFiles);

module.exports = router;
