const { z } = require('zod');
const { PROJECT_STATUSES } = require('../models/Project');

const createProjectSchema = z.object({
  projectName: z.string().min(2, 'Project name must be at least 2 characters').max(150),
  companyId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Valid company ID is required'),
  historicalPeriods: z.array(z.string().regex(/^\d{4}$/, 'Historical period must be a 4-digit year')).min(1, 'At least 1 historical period is required'),
  forecastYears: z.number().int().min(1).max(15).default(5),
  baseCurrency: z.string().length(3).default('USD'),
  modelTypes: z.array(z.enum(['three-statement', 'dcf', 'lbo'])).min(1, 'Select at least one model type').default(['three-statement', 'dcf']),
  status: z.enum(Object.values(PROJECT_STATUSES)).optional().default(PROJECT_STATUSES.DRAFT)
});

const updateProjectSchema = z.object({
  projectName: z.string().min(2).max(150).optional(),
  companyId: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
  historicalPeriods: z.array(z.string()).min(1).optional(),
  forecastYears: z.number().int().min(1).max(15).optional(),
  baseCurrency: z.string().length(3).optional(),
  modelTypes: z.array(z.enum(['three-statement', 'dcf', 'lbo'])).min(1).optional(),
  status: z.enum(Object.values(PROJECT_STATUSES)).optional()
});

module.exports = {
  createProjectSchema,
  updateProjectSchema
};
