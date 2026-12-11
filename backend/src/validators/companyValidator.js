const { z } = require('zod');

const companySchema = z.object({
  name: z.string().min(2, 'Company name must be at least 2 characters').max(150),
  industry: z.string().min(2, 'Industry is required').max(100),
  currency: z.string().length(3, 'Currency must be a 3-letter code (e.g. USD, EUR, GBP)').default('USD'),
  country: z.string().min(2).max(100).default('United States'),
  fiscalYearEnd: z.string().regex(/^\d{2}-\d{2}$/, 'Fiscal year end must be in MM-DD format (e.g. 12-31)').default('12-31'),
  description: z.string().max(1000).optional().default('')
});

const updateCompanySchema = companySchema.partial();

module.exports = {
  companySchema,
  updateCompanySchema
};
