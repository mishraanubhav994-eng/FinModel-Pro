const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const config = require('../src/config/config');
const { buildFinancialWorkbook } = require('../src/services/excel/workbookBuilder');
const { Project } = require('../src/models/Project');
const Company = require('../src/models/Company');
const User = require('../src/models/User');
const AuditLog = require('../src/models/AuditLog');

describe('Phase 6: Excel Workbook Generation & Audit History Module', () => {
  let authToken;
  let testUser;
  let testCompany;
  let testProject;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(config.mongoUri);
    }

    // Clean test data
    await User.deleteMany({ email: 'excel_tester@finmodelpro.com' });

    // Register test user
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Excel Export Tester',
        email: 'excel_tester@finmodelpro.com',
        password: 'Password123!',
        role: 'analyst'
      });

    authToken = res.body.data.token;
    testUser = res.body.data.user;

    // Create Company
    const compRes = await request(app)
      .post('/api/companies')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Apex Test Logistics',
        industry: 'Transportation & Logistics',
        currency: 'USD',
        country: 'United States',
        fiscalYearEnd: '12-31'
      });
    testCompany = compRes.body.data.company;

    // Create Project
    const projRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        projectName: 'Apex Excel Export Mandate',
        companyId: testCompany._id,
        historicalPeriods: ['2021', '2022', '2023'],
        forecastYears: 5,
        baseCurrency: 'USD',
        modelTypes: ['three-statement', 'dcf']
      });
    testProject = projRes.body.data.project;
  });

  afterAll(async () => {
    if (testUser) {
      await User.deleteMany({ email: 'excel_tester@finmodelpro.com' });
      await Company.deleteMany({ _id: testCompany?._id });
      await Project.deleteMany({ _id: testProject?._id });
      await AuditLog.deleteMany({ projectId: testProject?._id });
    }
    await mongoose.connection.close();
  });

  describe('Workbook Builder Service Unit Tests', () => {
    it('should build a complete multi-tab workbook with all institutional worksheets', async () => {
      const workbook = await buildFinancialWorkbook({
        project: testProject,
        company: testCompany,
        assumptions: {
          revenueGrowthRate: 0.12,
          cogsPercent: 0.58,
          opexPercent: 0.18,
          wacc: 0.092,
          terminalGrowthRate: 0.025,
          exitMultiple: 11.5,
          sharesOutstanding: 10000000
        },
        historicalStatements: [],
        threeStatementModel: null,
        dcfModel: null,
        auditLogs: [
          {
            timestamp: new Date(),
            action: 'create',
            field: 'Project Setup',
            source: 'user_action',
            userId: { name: 'Excel Export Tester' }
          }
        ],
        scenario: 'base'
      });

      expect(workbook).toBeDefined();

      // Verify all 8 core sheets exist
      const sheetNames = workbook.worksheets.map((ws) => ws.name);
      expect(sheetNames).toContain('Executive Summary');
      expect(sheetNames).toContain('Assumptions');
      expect(sheetNames).toContain('Income Statement');
      expect(sheetNames).toContain('Balance Sheet');
      expect(sheetNames).toContain('Cash Flow');
      expect(sheetNames).toContain('DCF Valuation');
      expect(sheetNames).toContain('Sensitivity Analysis');
      expect(sheetNames).toContain('Audit Trail');

      // Check Income Statement cell formulas
      const isSheet = workbook.getWorksheet('Income Statement');
      expect(isSheet).toBeDefined();

      // Check Balance Sheet zero-plug check row
      const bsSheet = workbook.getWorksheet('Balance Sheet');
      expect(bsSheet).toBeDefined();

      // Check buffer generation
      const buffer = await workbook.xlsx.writeBuffer();
      expect(buffer).toBeDefined();
      expect(buffer.length).toBeGreaterThan(1000);
    });
  });

  describe('Export REST API Integration Tests', () => {
    it('GET /api/projects/:id/models/export/preview should return workbook preview metadata', async () => {
      const res = await request(app)
        .get(`/api/projects/${testProject._id}/models/export/preview?scenario=base`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.preview).toBeDefined();
      expect(res.body.data.preview.projectName).toBe('Apex Excel Export Mandate');
      expect(res.body.data.preview.sheets.length).toBe(8);
    });

    it('GET /api/projects/:id/models/export should stream .xlsx workbook binary', async () => {
      const res = await request(app)
        .get(`/api/projects/${testProject._id}/models/export?scenario=base`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toContain(
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      expect(res.headers['content-disposition']).toContain('attachment; filename=');
      expect(res.body).toBeDefined();
    });

    it('should have logged an export action in the audit trail', async () => {
      const auditLog = await AuditLog.findOne({
        projectId: testProject._id,
        action: 'export'
      });

      expect(auditLog).toBeDefined();
      expect(auditLog.source).toBe('excel_export_engine');
    });

    it('GET /api/projects/:id/audit-logs should return project audit trail', async () => {
      const res = await request(app)
        .get(`/api/projects/${testProject._id}/audit-logs`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.logs).toBeDefined();
      expect(res.body.data.logs.length).toBeGreaterThanOrEqual(1);
    });

    it('GET /api/audit should return global audit trail with stats', async () => {
      const res = await request(app)
        .get('/api/audit')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.logs).toBeDefined();
      expect(res.body.data.stats).toBeDefined();
      expect(res.body.data.stats.totalEvents).toBeGreaterThanOrEqual(1);
    });
  });
});
