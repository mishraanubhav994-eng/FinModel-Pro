const mongoose = require('mongoose');
const config = require('../config/config');
const User = require('../models/User');
const Company = require('../models/Company');
const { Project, PROJECT_STATUSES } = require('../models/Project');
const AuditLog = require('../models/AuditLog');

const seedDemoData = async () => {
  try {
    console.log('[Seed] Connecting to database...');
    await mongoose.connect(config.mongoUri);

    console.log('[Seed] Clearing existing demo records...');
    await Promise.all([
      User.deleteMany({ email: { $in: ['analyst@finmodelpro.com', 'admin@finmodelpro.com'] } }),
      Company.deleteMany({ name: { $in: ['Apex Global Logistics Inc.', 'Vanguard HealthTech', 'Crestview Consumer Brands'] } })
    ]);

    console.log('[Seed] Creating demo users...');
    const analystPassword = await User.hashPassword('AnalystPass123!');
    const adminPassword = await User.hashPassword('AdminPass123!');

    const analyst = await User.create({
      name: 'Julian Hayes',
      email: 'analyst@finmodelpro.com',
      passwordHash: analystPassword,
      role: 'analyst',
      lastLogin: new Date()
    });

    const admin = await User.create({
      name: 'Victoria Sterling',
      email: 'admin@finmodelpro.com',
      passwordHash: adminPassword,
      role: 'admin',
      lastLogin: new Date()
    });

    console.log('[Seed] Creating sample companies...');
    const company1 = await Company.create({
      name: 'Apex Global Logistics Inc.',
      industry: 'Supply Chain & Transportation',
      currency: 'USD',
      country: 'United States',
      fiscalYearEnd: '12-31',
      description: 'Mid-market freight and cold-chain logistics provider operating in North America.',
      createdBy: analyst._id
    });

    const company2 = await Company.create({
      name: 'Vanguard HealthTech',
      industry: 'Healthcare Technology',
      currency: 'USD',
      country: 'United States',
      fiscalYearEnd: '12-31',
      description: 'Enterprise clinical workflow and telemetry software platform.',
      createdBy: analyst._id
    });

    const company3 = await Company.create({
      name: 'Crestview Consumer Brands',
      industry: 'Consumer Products',
      currency: 'EUR',
      country: 'Germany',
      fiscalYearEnd: '12-31',
      description: 'Specialty organic food and lifestyle brand manufacturer.',
      createdBy: admin._id
    });

    console.log('[Seed] Creating sample projects...');
    const project1 = await Project.create({
      projectName: 'Apex Logistics — 2026 M&A Valuation Model',
      companyId: company1._id,
      userId: analyst._id,
      historicalPeriods: ['2021', '2022', '2023'],
      forecastYears: 5,
      baseCurrency: 'USD',
      modelTypes: ['three-statement', 'dcf'],
      status: PROJECT_STATUSES.MODEL_GENERATED
    });

    const project2 = await Project.create({
      projectName: 'Vanguard Series B Financial Projection',
      companyId: company2._id,
      userId: analyst._id,
      historicalPeriods: ['2022', '2023'],
      forecastYears: 5,
      baseCurrency: 'USD',
      modelTypes: ['three-statement'],
      status: PROJECT_STATUSES.DATA_UPLOADED
    });

    const project3 = await Project.create({
      projectName: 'Crestview European Buyout Screen',
      companyId: company3._id,
      userId: admin._id,
      historicalPeriods: ['2020', '2021', '2022', '2023'],
      forecastYears: 7,
      baseCurrency: 'EUR',
      modelTypes: ['three-statement', 'dcf', 'lbo'],
      status: PROJECT_STATUSES.UNDER_REVIEW
    });

    console.log('[Seed] Writing initial audit trails...');
    await AuditLog.create([
      {
        projectId: project1._id,
        userId: analyst._id,
        action: 'create',
        field: 'Project Created',
        oldValue: null,
        newValue: 'Apex Logistics — 2026 M&A Valuation Model',
        source: 'user_action'
      },
      {
        projectId: project1._id,
        userId: analyst._id,
        action: 'recalculate',
        field: 'DCF WACC Adjusted',
        oldValue: '9.50%',
        newValue: '9.25%',
        source: 'recalculation_engine'
      },
      {
        projectId: project2._id,
        userId: analyst._id,
        action: 'approve',
        field: 'Historical Statements Mapped',
        oldValue: 'Draft Mapping',
        newValue: 'Approved GAAP Standard',
        source: 'user_action'
      }
    ]);

    console.log('✅ Demo seed completed successfully!');
    console.log('Analyst Login: analyst@finmodelpro.com / AnalystPass123!');
    console.log('Admin Login:   admin@finmodelpro.com / AdminPass123!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDemoData();
}

module.exports = seedDemoData;
