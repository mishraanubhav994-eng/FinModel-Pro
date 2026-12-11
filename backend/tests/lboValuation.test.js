const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const config = require('../src/config/config');
const { calculateLBOModel } = require('../src/services/lbo/lboEngine');
const { Project } = require('../src/models/Project');
const Company = require('../src/models/Company');
const User = require('../src/models/User');

describe('LBO Modeling Engine & Valuation Suite', () => {
  describe('Unit Calculations & Mathematical Formulas', () => {
    it('LBO Engine should calculate Sources & Uses, Debt Schedule, and MoIC/IRR accurately', () => {
      // Entry EBITDA: $10,000,000, Entry Multiple: 10.0x => EV = $100M
      // Senior Debt: 4.0x ($40M), Sub Debt: 1.5x ($15M) => Total Debt = $55M
      // Financing Fees = 2% of $55M = $1.1M, Advisory Fees = 1.5% of $100M = $1.5M
      // Total Uses = $100M + $1.1M + $1.5M = $102.6M
      // Sponsor Equity = $102.6M - $55M = $47.6M
      const res = calculateLBOModel({
        entryEbitda: 10000000,
        entryMultiple: 10.0,
        seniorDebtMultiple: 4.0,
        subDebtMultiple: 1.5,
        exitMultiple: 10.0,
        holdingPeriodYears: 5
      });

      expect(res.transactionSummary.enterpriseValue).toBe(100000000);
      expect(res.transactionSummary.totalDebt).toBe(55000000);
      expect(res.transactionSummary.sponsorEquity).toBe(47600000);
      expect(res.debtSchedule.length).toBe(5);

      // Verify positive returns on 5-year investment
      expect(res.returnsSummary.moic).toBeGreaterThan(1.0);
      expect(res.returnsSummary.irr).toBeGreaterThan(0);

      // Verify 2D sensitivity matrix dimensions
      expect(res.sensitivity.entrySteps.length).toBe(5);
      expect(res.sensitivity.exitSteps.length).toBe(5);
      expect(res.sensitivity.irrMatrix.length).toBe(5);
    });
  });

  describe('LBO REST API Endpoints', () => {
    let authToken;
    let testUser;
    let testCompany;
    let testProject;

    beforeAll(async () => {
      if (mongoose.connection.readyState === 0) {
        await mongoose.connect(config.mongoUri);
      }

      await User.deleteMany({ email: 'lbo_tester@finmodelpro.com' });

      const uRes = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'LBO Analyst',
          email: 'lbo_tester@finmodelpro.com',
          password: 'Password123!',
          role: 'analyst'
        });

      authToken = uRes.body.data.token;
      testUser = uRes.body.data.user;

      const cRes = await request(app)
        .post('/api/companies')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'LBO Target Industrial Corp',
          industry: 'Manufacturing',
          currency: 'USD'
        });
      testCompany = cRes.body.data.company;

      const pRes = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          projectName: 'LBO Buyout Model Mandate',
          companyId: testCompany._id,
          historicalPeriods: ['2021', '2022', '2023'],
          forecastYears: 5,
          modelTypes: ['three-statement', 'lbo']
        });
      testProject = pRes.body.data.project;
    });

    afterAll(async () => {
      if (testUser) {
        await User.deleteMany({ email: 'lbo_tester@finmodelpro.com' });
        await Company.deleteMany({ _id: testCompany?._id });
        await Project.deleteMany({ _id: testProject?._id });
      }
      await mongoose.connection.close();
    });

    it('POST /api/projects/:id/models/lbo should execute LBO model and save snapshot', async () => {
      const res = await request(app)
        .post(`/api/projects/${testProject._id}/models/lbo`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          entryEbitda: 15000000,
          entryMultiple: 10.5,
          exitMultiple: 11.0,
          seniorDebtMultiple: 4.0,
          subDebtMultiple: 1.5
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.lbo).toBeDefined();
      expect(res.body.data.lbo.returnsSummary.moic).toBeGreaterThan(1.0);
      expect(res.body.data.model.modelType).toBe('lbo');
    });

    it('GET /api/projects/:id/models/lbo should retrieve the generated LBO model', async () => {
      const res = await request(app)
        .get(`/api/projects/${testProject._id}/models/lbo`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.lbo).toBeDefined();
    });
  });
});
