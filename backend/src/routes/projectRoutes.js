const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { createProjectSchema, updateProjectSchema } = require('../validators/projectValidator');
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  duplicateProject
} = require('../controllers/projectController');

router.use(authenticate);

router.post('/', validate(createProjectSchema), createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.put('/:id', validate(updateProjectSchema), updateProject);
router.delete('/:id', deleteProject);
router.post('/:id/duplicate', duplicateProject);

module.exports = router;
