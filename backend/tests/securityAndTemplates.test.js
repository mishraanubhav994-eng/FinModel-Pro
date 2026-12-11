const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const config = require('../src/config/config');
const User = require('../src/models/User');
const Company = require('../src/models/Company');
const { Project } = require('../src/models/Project');

describe('Security, Settings, Templates & Global Models Hub', () => {
  let authToken;
  let testUser;
  let testCompany;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(config.mongoUri);
    }

    await User.deleteMany({ email: 'sec_tester@finmodelpro.com' });

    const uRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Security Analyst',
        email: 'sec_tester@finmodelpro.com',
        password: 'Password123!',
        role: 'analyst'
      });

    authToken = uRes.body.data.token;
    testUser = uRes.body.data.user;

    const cRes = await request(app)
      .post('/api/companies')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Template Test Co',
        industry: 'Technology',
        currency: 'USD'
      });
    testCompany = cRes.body.data.company;
  });

  afterAll(async () => {
    if (testUser) {
      await User.deleteMany({ email: 'sec_tester@finmodelpro.com' });
      await Company.deleteMany({ _id: testCompany?._id });
      await Project.deleteMany({ userId: testUser._id });
    }
    await mongoose.connection.close();
  });

  it('GET /api/templates should return all pre-configured industry templates', async () => {
    const res = await request(app)
      .get('/api/templates')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.templates.length).toBeGreaterThanOrEqual(5);
  });

  it('POST /api/templates/apply should instantiate a project from a template', async () => {
    const res = await request(app)
      .post('/api/templates/apply')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        templateId: 'saas-cloud',
        projectName: 'SaaS Template Project',
        companyId: testCompany._id
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.project).toBeDefined();
    expect(res.body.data.project.projectName).toBe('SaaS Template Project');
  });

  it('GET /api/settings should retrieve user profile and platform preferences', async () => {
    const res = await request(app)
      .get('/api/settings')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('sec_tester@finmodelpro.com');
    expect(res.body.data.preferences.decimalPrecision).toContain('Decimal.js');
  });

  it('PUT /api/settings/profile should update analyst name', async () => {
    const res = await request(app)
      .put('/api/settings/profile')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'Senior Partner Analyst' });

    expect(res.status).toBe(200);
    expect(res.body.data.user.name).toBe('Senior Partner Analyst');
  });

  it('GET /api/models should list models across all user projects', async () => {
    const res = await request(app)
      .get('/api/models')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.models).toBeDefined();
    expect(res.body.data.stats).toBeDefined();
  });
});
