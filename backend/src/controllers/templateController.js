const { Project, PROJECT_STATUSES } = require('../models/Project');
const Company = require('../models/Company');
const Assumption = require('../models/Assumption');
const AuditLog = require('../models/AuditLog');
const ApiResponse = require('../utils/apiResponse');

const TEMPLATES = [
  {
    id: 'saas-cloud',
    name: 'SaaS & Enterprise Cloud Platform',
    category: 'Technology & Software',
    badge: 'High-Growth Tech',
    description: 'Optimized for subscription recurring revenue, high gross margins, customer acquisition operating leverage, and Rule of 40 tracking.',
    targetIndustry: 'Technology',
    forecastYears: 5,
    defaultCurrency: 'USD',
    modelTypes: ['three-statement', 'dcf'],
    drivers: {
      revenueGrowthRate: 0.22,
      cogsPercent: 0.22, // 78% Gross Margin
      opexPercent: 0.48, // Operating leverage over 5 years
      depreciationPercentOfPPE: 0.12,
      taxRate: 0.21,
      capexPercentOfRevenue: 0.04,
      arPercentOfRevenue: 0.14,
      inventoryPercentOfCOGS: 0.02,
      apPercentOfCOGS: 0.12,
      interestRate: 0.065,
      wacc: 0.095,
      terminalGrowthRate: 0.035,
      exitMultiple: 18.0
    }
  },
  {
    id: 'supply-chain-logistics',
    name: 'Freight Infrastructure & Cold Chain',
    category: 'Transportation & Logistics',
    badge: 'Asset-Heavy',
    description: 'Configured for fleet equipment depreciation schedules, fuel & warehousing operational leverage, and working capital cycles.',
    targetIndustry: 'Logistics',
    forecastYears: 5,
    defaultCurrency: 'USD',
    modelTypes: ['three-statement', 'dcf'],
    drivers: {
      revenueGrowthRate: 0.10,
      cogsPercent: 0.62,
      opexPercent: 0.18,
      depreciationPercentOfPPE: 0.10,
      taxRate: 0.21,
      capexPercentOfRevenue: 0.08,
      arPercentOfRevenue: 0.12,
      inventoryPercentOfCOGS: 0.15,
      apPercentOfCOGS: 0.16,
      interestRate: 0.06,
      wacc: 0.088,
      terminalGrowthRate: 0.025,
      exitMultiple: 10.5
    }
  },
  {
    id: 'healthcare-medtech',
    name: 'Clinical MedTech & Diagnostics',
    category: 'Healthcare & Life Sciences',
    badge: 'Defensive Cash Flow',
    description: 'Engineered for regulatory trial amortization, defensive payer reimbursement cash flows, and high patent-protected gross margins.',
    targetIndustry: 'Healthcare',
    forecastYears: 5,
    defaultCurrency: 'USD',
    modelTypes: ['three-statement', 'dcf'],
    drivers: {
      revenueGrowthRate: 0.14,
      cogsPercent: 0.38,
      opexPercent: 0.32,
      depreciationPercentOfPPE: 0.09,
      taxRate: 0.21,
      capexPercentOfRevenue: 0.07,
      arPercentOfRevenue: 0.15,
      inventoryPercentOfCOGS: 0.16,
      apPercentOfCOGS: 0.14,
      interestRate: 0.058,
      wacc: 0.085,
      terminalGrowthRate: 0.03,
      exitMultiple: 13.5
    }
  },
  {
    id: 'consumer-ecommerce',
    name: 'Omnichannel Consumer & Lifestyle Brands',
    category: 'Consumer & Retail',
    badge: 'Working Capital Sensitive',
    description: 'Calibrated for merchandise inventory turns, seasonal supplier payment terms, and direct-to-consumer advertising payback.',
    targetIndustry: 'Consumer Goods',
    forecastYears: 5,
    defaultCurrency: 'USD',
    modelTypes: ['three-statement', 'dcf'],
    drivers: {
      revenueGrowthRate: 0.09,
      cogsPercent: 0.52,
      opexPercent: 0.26,
      depreciationPercentOfPPE: 0.08,
      taxRate: 0.21,
      capexPercentOfRevenue: 0.05,
      arPercentOfRevenue: 0.09,
      inventoryPercentOfCOGS: 0.20,
      apPercentOfCOGS: 0.18,
      interestRate: 0.065,
      wacc: 0.090,
      terminalGrowthRate: 0.022,
      exitMultiple: 11.0
    }
  },
  {
    id: 'industrial-manufacturing',
    name: 'Engineered Industrial Components',
    category: 'Industrials & Materials',
    badge: 'Capital Intensive',
    description: 'Designed for production plant maintenance CapEx, heavy machine PP&E roll-forwards, and credit facility debt capacity.',
    targetIndustry: 'Manufacturing',
    forecastYears: 5,
    defaultCurrency: 'USD',
    modelTypes: ['three-statement', 'dcf', 'lbo'],
    drivers: {
      revenueGrowthRate: 0.06,
      cogsPercent: 0.68,
      opexPercent: 0.16,
      depreciationPercentOfPPE: 0.09,
      taxRate: 0.21,
      capexPercentOfRevenue: 0.09,
      arPercentOfRevenue: 0.14,
      inventoryPercentOfCOGS: 0.18,
      apPercentOfCOGS: 0.15,
      interestRate: 0.068,
      wacc: 0.082,
      terminalGrowthRate: 0.020,
      exitMultiple: 8.5
    }
  },
  {
    id: 'pe-lbo-buyout',
    name: 'Private Equity Leveraged Buyout Screen',
    category: 'Private Equity & M&A',
    badge: 'Returns Engine',
    description: 'Institutional buyout architecture with 5.5x debt capacity, senior cash sweep, debt paydown schedule, and MoIC/IRR waterfall.',
    targetIndustry: 'Financial Sponsor',
    forecastYears: 5,
    defaultCurrency: 'USD',
    modelTypes: ['three-statement', 'dcf', 'lbo'],
    drivers: {
      revenueGrowthRate: 0.10,
      cogsPercent: 0.58,
      opexPercent: 0.18,
      depreciationPercentOfPPE: 0.10,
      taxRate: 0.21,
      capexPercentOfRevenue: 0.06,
      arPercentOfRevenue: 0.12,
      inventoryPercentOfCOGS: 0.16,
      apPercentOfCOGS: 0.17,
      interestRate: 0.065,
      wacc: 0.092,
      terminalGrowthRate: 0.025,
      exitMultiple: 10.0
    }
  }
];

const getTemplates = async (req, res) => {
  return ApiResponse.success(res, { templates: TEMPLATES }, 'Financial model templates retrieved');
};

const createProjectFromTemplate = async (req, res, next) => {
  try {
    const { templateId, projectName, companyId } = req.body;

    const template = TEMPLATES.find((t) => t.id === templateId);
    if (!template) {
      return ApiResponse.error(res, 'Template not found', 404, 'NOT_FOUND');
    }

    const company = await Company.findOne({ _id: companyId, createdBy: req.user._id });
    if (!company) {
      return ApiResponse.error(res, 'Company not found or access denied', 404, 'NOT_FOUND');
    }

    // Create Project
    const project = await Project.create({
      projectName: projectName || `${company.name} — ${template.name}`,
      companyId: company._id,
      userId: req.user._id,
      historicalPeriods: ['2021', '2022', '2023'],
      forecastYears: template.forecastYears || 5,
      baseCurrency: template.defaultCurrency || company.currency || 'USD',
      modelTypes: template.modelTypes || ['three-statement', 'dcf'],
      status: PROJECT_STATUSES.DRAFT
    });

    // Initialize Assumptions from template drivers
    await Assumption.create({
      projectId: project._id,
      scenario: 'base',
      ...template.drivers,
      updatedBy: req.user._id
    });

    // Write audit log
    await AuditLog.create({
      projectId: project._id,
      userId: req.user._id,
      action: 'create',
      field: `Project Created from Template: ${template.name}`,
      oldValue: null,
      newValue: project.projectName,
      source: 'template_engine'
    });

    return ApiResponse.success(
      res,
      { project, template },
      `Project created successfully using template ${template.name}`,
      201
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTemplates,
  createProjectFromTemplate,
  TEMPLATES
};
