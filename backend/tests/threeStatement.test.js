const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const config = require('../src/config/config');
const { calculateIncomeStatementPeriod } = require('../src/services/threeStatement/incomeStatementEngine');
const { calculateBalanceSheetPeriod } = require('../src/services/threeStatement/balanceSheetEngine');
const { calculateCashFlowPeriod } = require('../src/services/threeStatement/cashFlowEngine');
const { generateThreeStatementModel } = require('../src/services/threeStatement/threeStatementIntegrator');

describe('Phase 4: Three-Statement Financial Engine & Mathematical Precision', () => {
  describe('Unit Calculations with Arbitrary-Scale Decimal.js Arithmetic', () => {
    it('Income Statement Engine should accurately compute margins, taxes, and net income', () => {
      const res = calculateIncomeStatementPeriod({
        priorRevenue: 50000000,
        growthRate: 0.10, // 10%
        cogsPercent: 0.60, // 60%
        opexPercent: 0.15, // 15%
        beginningPPE: 20000000,
        depreciationPercentOfPPE: 0.10, // 10%
        beginningDebt: 10000000,
        interestRate: 0.05, // 5%
        taxRate: 0.20 // 20%
      });

      // Expected:
      // Revenue = 50M * 1.1 = 55,000,000
      // COGS = 55M * 0.60 = 33,000,000
      // Gross Profit = 22,000,000
      // OpEx = 55M * 0.15 = 8,250,000
      // EBITDA = 22M - 8.25M = 13,750,000
      // D&A = 20M * 0.10 = 2,000,000
      // EBIT = 13.75M - 2M = 11,750,000
      // Interest = 10M * 0.05 = 500,000
      // EBT = 11.250,000
      // Taxes = 11.25M * 0.20 = 2,250,000
      // Net Income = 9,000,000
      expect(res.revenue).toBe(55000000);
      expect(res.cogs).toBe(33000000);
      expect(res.grossProfit).toBe(22000000);
      expect(res.operatingExpenses).toBe(8250000);
      expect(res.ebitda).toBe(13750000);
      expect(res.depreciationAmortization).toBe(2000000);
      expect(res.ebit).toBe(11750000);
      expect(res.interestExpense).toBe(500000);
      expect(res.ebt).toBe(11250000);
      expect(res.taxes).toBe(2250000);
      expect(res.netIncome).toBe(9000000);
    });

    it('Three-Statement Integrator should maintain strict Assets == Liabilities + Equity balance across 5 forecast years', () => {
      const historicalStatements = [
        {
          statementType: 'income_statement',
          financialPeriod: '2023',
          lineItems: {
            revenue: 50000000,
            cogs: 30000000,
            gross_profit: 20000000,
            operating_expenses: 8000000,
            ebitda: 12000000,
            depreciation_amortization: 2000000,
            ebit: 10000000,
            interest_expense: 600000,
            taxes: 1974000,
            net_income: 7426000
          }
        },
        {
          statementType: 'balance_sheet',
          financialPeriod: '2023',
          lineItems: {
            cash: 8000000,
            accounts_receivable: 6000000,
            inventory: 4500000,
            other_current_assets: 1000000,
            ppe: 25000000,
            total_assets: 44500000,
            accounts_payable: 5000000,
            long_term_debt: 10000000,
            other_liabilities: 2000000,
            total_liabilities: 17000000,
            shareholders_equity: 27500000
          }
        }
      ];

      const model = generateThreeStatementModel({
        historicalStatements,
        historicalPeriods: ['2023'],
        forecastYearsCount: 5,
        assumptions: {
          revenueGrowthRate: 0.12,
          cogsPercent: 0.58,
          opexPercent: 0.16,
          depreciationPercentOfPPE: 0.10,
          taxRate: 0.21,
          capexPercentOfRevenue: 0.08,
          arPercentOfRevenue: 0.12,
          inventoryPercentOfCOGS: 0.15,
          apPercentOfCOGS: 0.17,
          interestRate: 0.06,
          dividendPayoutRatio: 0.10,
          annualDebtRepayment: 500000
        }
      });

      expect(model.forecastPeriods.length).toBe(5);
      expect(model.status).toBe('valid');

      // Check balance check for every forecast period
      model.forecastPeriods.forEach((fwdPeriod) => {
        const bs = model.balanceSheet[fwdPeriod];
        expect(bs.isBalanced).toBe(true);
        expect(Math.abs(bs.discrepancy)).toBeLessThanOrEqual(0.02);
      });
    });
  });

  describe('Integration Endpoints for Three-Statement Model and Dynamic Assumptions', () => {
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

      // Create test company
      const compRes = await request(app)
        .post('/api/companies')
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          name: 'Pinnacle Aerospace Technologies',
          industry: 'Defense & Aerospace',
          currency: 'USD',
          country: 'United States',
          fiscalYearEnd: '12-31'
        });

      // Create test project
      const projRes = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          projectName: 'Pinnacle 5-Year LRP Three-Statement Projection',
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

    it('POST /api/projects/:id/models/three-statement should generate versioned 3-statement snapshot', async () => {
      const res = await request(app)
        .post(`/api/projects/${testProjectId}/models/three-statement`)
        .set('Authorization', `Bearer ${analystToken}`)
        .send({ scenario: 'base' });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.model.modelType).toBe('three-statement');
      expect(res.body.data.model.version).toBe(1);
      expect(res.body.data.model.results.threeStatement).toBeDefined();
      expect(res.body.data.model.status).toBe('valid');
    });

    it('GET /api/projects/:id/models/assumptions should return editable scenario parameters', async () => {
      const res = await request(app)
        .get(`/api/projects/${testProjectId}/models/assumptions?scenario=base`)
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.assumptions.revenueGrowthRate).toBeDefined();
      expect(res.body.data.assumptions.cogsPercent).toBeDefined();
    });

    it('PUT /api/projects/:id/models/assumptions should update assumption drivers and recalculate model to v2', async () => {
      const res = await request(app)
        .put(`/api/projects/${testProjectId}/models/assumptions`)
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          scenario: 'base',
          revenueGrowthRate: 0.16,
          cogsPercent: 0.55
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.assumptions.revenueGrowthRate).toBe(0.16);
      expect(res.body.data.model.version).toBe(2);
      expect(res.body.data.model.status).toBe('valid');
    });
  });
});
