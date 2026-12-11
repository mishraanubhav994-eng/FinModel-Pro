const request = require('supertest');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const app = require('../src/app');
const config = require('../src/config/config');
const { parseFinancialFile } = require('../src/services/fileParser/excelParserService');
const { matchCategory } = require('../src/services/financialMapper/mappingService');
const { validateStatementPeriod } = require('../src/services/validation/financialReconciliationService');

describe('Phase 3: Financial Data Import and Normalization Module', () => {
  let analystToken;
  let testCompanyId;
  let testProjectId;
  let sampleCsvPath;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(config.mongoUri);
    }

    // Login as analyst
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'analyst@finmodelpro.com',
        password: 'AnalystPass123!'
      });
    analystToken = loginRes.body.data.token;

    // Create test company
    const compRes = await request(app)
      .post('/api/companies')
      .set('Authorization', `Bearer ${analystToken}`)
      .send({
        name: 'OmniCorp Industrial Holdings',
        industry: 'Manufacturing',
        currency: 'USD',
        country: 'United States',
        fiscalYearEnd: '12-31'
      });
    testCompanyId = compRes.body.data.company._id;

    // Create test project
    const projRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${analystToken}`)
      .send({
        projectName: 'OmniCorp 3Y Historical Statements Audit',
        companyId: testCompanyId,
        historicalPeriods: ['2021', '2022', '2023'],
        forecastYears: 5,
        baseCurrency: 'USD',
        modelTypes: ['three-statement', 'dcf']
      });
    testProjectId = projRes.body.data.project._id;

    // Create a synthetic sample CSV file with standard P&L and Balance Sheet line items
    sampleCsvPath = path.join(__dirname, 'sample_financials.csv');
    const sampleCsvContent = [
      'Line Item,2021,2022,2023',
      'Total Revenue,10000000,12000000,14500000',
      'Cost of Goods Sold,6000000,7000000,8200000',
      'Gross Profit,4000000,5000000,6300000',
      'Operating Expenses,2200000,2600000,3100000',
      'EBITDA,1800000,2400000,3200000',
      'Depreciation & Amortization,500000,600000,700000',
      'Operating Income (EBIT),1300000,1800000,2500000',
      'Interest Expense,200000,220000,240000',
      'Income Taxes,250000,350000,500000',
      'Net Income,850000,1230000,1760000',
      'Cash and Cash Equivalents,1500000,1800000,2200000',
      'Accounts Receivable,1200000,1400000,1650000',
      'Inventory,1800000,2100000,2450000',
      'Property Plant and Equipment,4500000,5200000,5900000',
      'Total Assets,9000000,10500000,12200000',
      'Accounts Payable,1100000,1300000,1500000',
      'Long-Term Debt,2500000,2800000,3100000',
      'Total Liabilities,3600000,4100000,4600000',
      "Shareholders' Equity,5400000,6400000,7600000"
    ].join('\n');

    fs.writeFileSync(sampleCsvPath, sampleCsvContent, 'utf-8');
  }, 15000);

  afterAll(async () => {
    if (fs.existsSync(sampleCsvPath)) {
      fs.unlinkSync(sampleCsvPath);
    }
    // Cleanup project and company
    if (testProjectId) {
      await request(app).delete(`/api/projects/${testProjectId}`).set('Authorization', `Bearer ${analystToken}`);
    }
    if (testCompanyId) {
      await request(app).delete(`/api/companies/${testCompanyId}`).set('Authorization', `Bearer ${analystToken}`);
    }
    await mongoose.connection.close();
  });

  describe('Spreadsheet Parsing & Auto-Mapping Services', () => {
    it('parseFinancialFile should parse CSV and extract periods and rows', async () => {
      const parsed = await parseFinancialFile(sampleCsvPath);
      expect(parsed.detectedPeriods).toEqual(['2021', '2022', '2023']);
      expect(parsed.parsedSheets.length).toBe(1);
      expect(parsed.parsedSheets[0].rows.length).toBe(19);
    });

    it('matchCategory should map standard financial lines with high confidence', () => {
      const revMatch = matchCategory('Total Revenue');
      expect(revMatch.targetCategory).toBe('revenue');
      expect(revMatch.confidence).toBe('high');

      const cogsMatch = matchCategory('Cost of Goods Sold');
      expect(cogsMatch.targetCategory).toBe('cogs');

      const bsMatch = matchCategory('Accounts Receivable');
      expect(bsMatch.targetCategory).toBe('accounts_receivable');
    });

    it('validateStatementPeriod should verify that Assets = Liabilities + Equity', () => {
      // Reconciled sample: Assets 9,000,000 = Liab 3,600,000 + Equity 5,400,000
      const reconciled = validateStatementPeriod('2021', {
        revenue: 10000000,
        cogs: 6000000,
        gross_profit: 4000000,
        total_assets: 9000000,
        total_liabilities: 3600000,
        shareholders_equity: 5400000
      });
      expect(reconciled.isBalanced).toBe(true);
      expect(reconciled.status).toBe('valid');
      expect(reconciled.balanceDiscrepancy).toBe(0);
    });
  });

  describe('Upload & Approval REST API Endpoints', () => {
    let uploadedFileId;

    it('POST /api/projects/:id/upload should upload, parse, and propose mappings', async () => {
      const res = await request(app)
        .post(`/api/projects/${testProjectId}/upload`)
        .set('Authorization', `Bearer ${analystToken}`)
        .attach('file', sampleCsvPath);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.detectedPeriods).toEqual(['2021', '2022', '2023']);
      expect(Array.isArray(res.body.data.mappings)).toBe(true);
      expect(res.body.data.mappings.length).toBeGreaterThan(10);
      uploadedFileId = res.body.data.fileId;
    });

    it('GET /api/projects/:id/files should return project upload history', async () => {
      const res = await request(app)
        .get(`/api/projects/${testProjectId}/files`)
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.files.length).toBeGreaterThanOrEqual(1);
    });

    it('GET /api/projects/:id/financials should return normalized statements preview with validation checks', async () => {
      const res = await request(app)
        .get(`/api/projects/${testProjectId}/financials`)
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.statements).toBeDefined();
      expect(res.body.data.validations.length).toBe(3);
    });

    it('POST /api/projects/:id/financials/approve should approve statements and advance project status', async () => {
      const res = await request(app)
        .post(`/api/projects/${testProjectId}/financials/approve`)
        .set('Authorization', `Bearer ${analystToken}`)
        .send({ fileId: uploadedFileId });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('data_uploaded');

      // Verify project status in database
      const projCheck = await request(app)
        .get(`/api/projects/${testProjectId}`)
        .set('Authorization', `Bearer ${analystToken}`);
      expect(projCheck.body.data.project.status).toBe('data_uploaded');
    });
  });
});
