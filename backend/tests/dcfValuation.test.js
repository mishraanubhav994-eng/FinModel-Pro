const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const config = require('../src/config/config');
const { calculateFCFFPeriod } = require('../src/services/dcf/fcffEngine');
const { calculateWACC } = require('../src/services/dcf/waccEngine');
const { calculateDCFValuation } = require('../src/services/dcf/dcfValuationEngine');

describe('Phase 5: DCF Valuation & Sensitivity Analysis Module', () => {
  describe('Unit Calculations & Mathematical Formulas', () => {
    it('FCFF Engine should accurately compute Unlevered Free Cash Flow', () => {
      // EBIT: 10,000,000, Tax Rate: 20%, D&A: 2,000,000, CapEx: 3,000,000, Delta NWC: 500,000
      // NOPAT = 10M * (1 - 0.20) = 8,000,000
      // FCFF = 8M + 2M - 3M - 0.5M = 6,500,000
      const res = calculateFCFFPeriod({
        ebit: 10000000,
        taxRate: 0.20,
        depreciationAmortization: 2000000,
        capex: 3000000,
        changeInWorkingCapital: 500000
      });

      expect(res.nopat).toBe(8000000);
      expect(res.fcff).toBe(6500000);
    });

    it('WACC Engine should calculate CAPM Cost of Equity and blended cost of capital', () => {
      // Rf: 4.0%, Beta: 1.2, ERP: 5.0% => Cost of Equity = 4% + 1.2 * 5% = 10.0%
      // Pre-tax Kd: 6.0%, Tax Rate: 20% => After-tax Kd = 6% * (1 - 0.20) = 4.8%
      // Equity Weight: 70%, Debt Weight: 30%
      // WACC = 0.70 * 10.0% + 0.30 * 4.8% = 7.0% + 1.44% = 8.44%
      const res = calculateWACC({
        riskFreeRate: 0.04,
        beta: 1.2,
        equityRiskPremium: 0.05,
        costOfDebt: 0.06,
        taxRate: 0.20,
        equityWeight: 0.70,
        debtWeight: 0.30
      });

      expect(res.costOfEquity).toBe(0.10);
      expect(res.afterTaxCostOfDebt).toBe(0.048);
      expect(res.wacc).toBe(0.0844);
    });

    it('DCF Valuation Engine should calculate Terminal Values and 2D sensitivity matrix', () => {
      const mockThreeStatement = {
        forecastPeriods: ['2024', '2025', '2026'],
        historicalPeriods: ['2023'],
        incomeStatement: {
          '2023': { revenue: 50000000, ebit: 10000000, ebt: 10000000, taxes: 2100000, ebitda: 12000000 },
          '2024': { revenue: 55000000, ebit: 11000000, ebt: 11000000, taxes: 2310000, ebitda: 13500000 },
          '2025': { revenue: 60500000, ebit: 12100000, ebt: 12100000, taxes: 2541000, ebitda: 15000000 },
          '2026': { revenue: 66550000, ebit: 13310000, ebt: 13310000, taxes: 2795100, ebitda: 16500000 }
        },
        balanceSheet: {
          '2023': { totalDebt: 10000000, cash: 4000000 }
        },
        cashFlow: {
          '2024': { capex: 4000000, changeInWorkingCapital: 600000 },
          '2025': { capex: 4500000, changeInWorkingCapital: 700000 },
          '2026': { capex: 5000000, changeInWorkingCapital: 800000 }
        }
      };

      const dcf = calculateDCFValuation({
        threeStatementModel: mockThreeStatement,
        waccInput: 0.09,
        terminalGrowthRate: 0.025,
        exitMultiple: 9.0,
        sharesOutstanding: 5000000,
        midYearConvention: true,
        primaryMethod: 'perpetuity'
      });

      expect(dcf.valuationSummary.enterpriseValue).toBeGreaterThan(0);
      expect(dcf.valuationSummary.equityValue).toBeGreaterThan(0);
      expect(dcf.valuationSummary.impliedSharePrice).toBeGreaterThan(0);
      expect(dcf.fcffProjections.length).toBe(3);

      // Verify Sensitivity Matrix has 5 rows and 5 columns
      expect(dcf.sensitivity.waccVsGrowth.waccValues.length).toBe(5);
      expect(dcf.sensitivity.waccVsGrowth.growthValues.length).toBe(5);
      expect(dcf.sensitivity.waccVsGrowth.enterpriseValueMatrix.length).toBe(5);
      expect(dcf.sensitivity.waccVsGrowth.sharePriceMatrix.length).toBe(5);
    });
  });

  describe('DCF REST Endpoints', () => {
    let analystToken;
    let testProjectId;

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

      // Create company
      const compRes = await request(app)
        .post('/api/companies')
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          name: 'Aerovance Defence Dynamics',
          industry: 'Aerospace & Defense',
          currency: 'USD',
          country: 'United States',
          fiscalYearEnd: '12-31'
        });

      // Create project
      const projRes = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          projectName: 'Aerovance DCF Valuation Mandate',
          companyId: compRes.body.data.company._id,
          historicalPeriods: ['2022', '2023'],
          forecastYears: 5,
          baseCurrency: 'USD',
          modelTypes: ['three-statement', 'dcf']
        });
      testProjectId = projRes.body.data.project._id;
    }, 15000);

    afterAll(async () => {
      if (testProjectId) {
        await request(app).delete(`/api/projects/${testProjectId}`).set('Authorization', `Bearer ${analystToken}`);
      }
      await mongoose.connection.close();
    });

    it('POST /api/projects/:id/models/dcf should execute DCF valuation and return sensitivity matrices', async () => {
      const res = await request(app)
        .post(`/api/projects/${testProjectId}/models/dcf`)
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          scenario: 'base',
          wacc: 0.0925,
          terminalGrowthRate: 0.025,
          exitMultiple: 10.0,
          sharesOutstanding: 10000000,
          midYearConvention: true,
          primaryMethod: 'perpetuity'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.dcf).toBeDefined();
      expect(res.body.data.dcf.valuationSummary.impliedSharePrice).toBeGreaterThan(0);
      expect(res.body.data.dcf.sensitivity.waccVsGrowth.enterpriseValueMatrix.length).toBe(5);
    });

    it('GET /api/projects/:id/models/dcf should retrieve existing DCF model snapshot', async () => {
      const res = await request(app)
        .get(`/api/projects/${testProjectId}/models/dcf?scenario=base`)
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.dcf.valuationSummary.enterpriseValue).toBeDefined();
    });
  });
});
