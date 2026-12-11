const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const config = require('../src/config/config');

describe('Company and Project Management API', () => {
  let analystToken;
  let createdCompanyId;
  let createdProjectId;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(config.mongoUri);
    }

    // Login as seeded analyst
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'analyst@finmodelpro.com',
        password: 'AnalystPass123!'
      });

    expect(loginRes.statusCode).toBe(200);
    analystToken = loginRes.body.data.token;
    expect(analystToken).toBeDefined();
  }, 15000);

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('Company Operations', () => {
    it('POST /api/companies should create a new institutional company profile', async () => {
      const res = await request(app)
        .post('/api/companies')
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          name: 'Meridian Capital Partners',
          industry: 'Financial Services',
          currency: 'USD',
          country: 'United States',
          fiscalYearEnd: '12-31',
          description: 'Mid-market private equity and corporate advisory firm.'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.company.name).toBe('Meridian Capital Partners');
      createdCompanyId = res.body.data.company._id;
    });

    it('GET /api/companies should list user companies with projectCount', async () => {
      const res = await request(app)
        .get('/api/companies')
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data.companies)).toBe(true);
      expect(res.body.data.companies.length).toBeGreaterThanOrEqual(1);
    });

    it('PUT /api/companies/:id should update company metadata', async () => {
      const res = await request(app)
        .put(`/api/companies/${createdCompanyId}`)
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          industry: 'Investment Banking & Advisory'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.company.industry).toBe('Investment Banking & Advisory');
    });
  });

  describe('Project Operations', () => {
    it('POST /api/projects should create a financial project and write audit log', async () => {
      const res = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          projectName: 'Meridian 2026 M&A Valuation Model',
          companyId: createdCompanyId,
          historicalPeriods: ['2021', '2022', '2023'],
          forecastYears: 5,
          baseCurrency: 'USD',
          modelTypes: ['three-statement', 'dcf']
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.project.projectName).toBe('Meridian 2026 M&A Valuation Model');
      expect(res.body.data.project.status).toBe('draft');
      createdProjectId = res.body.data.project._id;
    });

    it('GET /api/projects/:id should fetch project with audit logs and models', async () => {
      const res = await request(app)
        .get(`/api/projects/${createdProjectId}`)
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.project.projectName).toBe('Meridian 2026 M&A Valuation Model');
      expect(Array.isArray(res.body.data.project.auditLogs)).toBe(true);
      expect(res.body.data.project.auditLogs.length).toBeGreaterThanOrEqual(1);
    });

    it('POST /api/projects/:id/duplicate should clone project with (Copy) label and reset status', async () => {
      const res = await request(app)
        .post(`/api/projects/${createdProjectId}/duplicate`)
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.project.projectName).toContain('(Copy)');
      expect(res.body.data.project.status).toBe('draft');

      // Cleanup duplicate
      await request(app)
        .delete(`/api/projects/${res.body.data.project._id}`)
        .set('Authorization', `Bearer ${analystToken}`);
    });

    it('DELETE /api/companies/:id should be blocked when projects are linked', async () => {
      const res = await request(app)
        .delete(`/api/companies/${createdCompanyId}`)
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.statusCode).toBe(400);
      expect(res.body.error.code).toBe('HAS_DEPENDENT_PROJECTS');
    });

    it('DELETE /api/projects/:id should delete project and associated records', async () => {
      const res = await request(app)
        .delete(`/api/projects/${createdProjectId}`)
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      // Now company can be safely deleted
      const compDeleteRes = await request(app)
        .delete(`/api/companies/${createdCompanyId}`)
        .set('Authorization', `Bearer ${analystToken}`);
      expect(compDeleteRes.statusCode).toBe(200);
    });
  });
});
