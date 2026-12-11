const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { companySchema, updateCompanySchema } = require('../validators/companyValidator');
const {
  createCompany,
  getCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany
} = require('../controllers/companyController');

router.use(authenticate);

router.post('/', validate(companySchema), createCompany);
router.get('/', getCompanies);
router.get('/:id', getCompanyById);
router.put('/:id', validate(updateCompanySchema), updateCompany);
router.delete('/:id', deleteCompany);

module.exports = router;
