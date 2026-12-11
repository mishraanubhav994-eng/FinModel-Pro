const { Project } = require('../models/Project');
const Company = require('../models/Company');
const FinancialModel = require('../models/FinancialModel');
const FinancialStatement = require('../models/FinancialStatement');
const Assumption = require('../models/Assumption');
const AuditLog = require('../models/AuditLog');
const { generateThreeStatementModel } = require('../services/threeStatement/threeStatementIntegrator');
const { calculateDCFValuation } = require('../services/dcf/dcfValuationEngine');
const { buildFinancialWorkbook } = require('../services/excel/workbookBuilder');
const ApiResponse = require('../utils/apiResponse');

/**
 * Generates and streams an investment banking Excel workbook (.xlsx)
 * with live formulas, zero-plug reconciliation, DCF valuation, and audit trail.
 */
const exportProjectWorkbook = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { scenario = 'base' } = req.query;

    // 1. Fetch project and verify ownership/access
    const project = await Project.findOne({ _id: projectId, userId: req.user._id }).populate('companyId');
    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    const company = project.companyId || {
      name: 'Target Enterprise',
      industry: 'General Corporate',
      country: 'United States',
      currency: project.baseCurrency || 'USD',
      fiscalYearEnd: '12-31'
    };

    // 2. Fetch or create scenario assumptions
    let assumption = await Assumption.findOne({ projectId, scenario });
    if (!assumption) {
      assumption = await Assumption.create({
        projectId,
        scenario,
        revenueGrowthRate: scenario === 'bull' ? 0.18 : scenario === 'bear' ? 0.05 : 0.12,
        cogsPercent: scenario === 'bull' ? 0.54 : scenario === 'bear' ? 0.63 : 0.58,
        opexPercent: scenario === 'bull' ? 0.15 : scenario === 'bear' ? 0.22 : 0.18,
        depreciationPercentOfPPE: 0.10,
        taxRate: 0.21,
        capexPercentOfRevenue: 0.08,
        arPercentOfRevenue: 0.12,
        inventoryPercentOfCOGS: 0.16,
        apPercentOfCOGS: 0.17,
        interestRate: 0.06,
        updatedBy: req.user._id
      });
    }

    // 3. Fetch historical statements
    const historicalStatements = await FinancialStatement.find({
      projectId,
      isApproved: true
    }).lean();

    // 4. Fetch or generate three-statement model
    let threeStatementModel = await FinancialModel.findOne({
      projectId,
      modelType: 'three-statement',
      scenario
    }).sort({ version: -1 });

    if (!threeStatementModel) {
      const results = generateThreeStatementModel({
        historicalStatements,
        historicalPeriods: project.historicalPeriods,
        forecastYearsCount: project.forecastYears || 5,
        assumptions: assumption.toObject()
      });

      threeStatementModel = await FinancialModel.create({
        projectId,
        modelType: 'three-statement',
        version: 1,
        scenario,
        inputs: {
          historicalPeriods: project.historicalPeriods,
          forecastYearsCount: project.forecastYears
        },
        assumptionsSnapshot: assumption.toObject(),
        results: { threeStatement: results },
        status: results.status,
        createdBy: req.user._id
      });
    }

    // 5. Fetch or generate DCF model
    let dcfModel = await FinancialModel.findOne({
      projectId,
      modelType: 'dcf',
      scenario
    }).sort({ version: -1 });

    if (!dcfModel) {
      const dcfResults = calculateDCFValuation({
        threeStatementModel: threeStatementModel.results.threeStatement,
        waccInput: assumption.wacc || 0.092,
        waccParameters: {
          riskFreeRate: assumption.riskFreeRate || 0.042,
          beta: assumption.beta || 1.15,
          equityRiskPremium: assumption.equityRiskPremium || 0.055,
          costOfDebt: assumption.costOfDebt || 0.065,
          taxRate: assumption.taxRate || 0.21,
          equityWeight: assumption.equityWeight || 0.75,
          debtWeight: assumption.debtWeight || 0.25
        },
        terminalGrowthRate: assumption.terminalGrowthRate || 0.025,
        exitMultiple: assumption.exitMultiple || 11.5,
        sharesOutstanding: assumption.sharesOutstanding || 10000000,
        midYearConvention: assumption.midYearConvention ?? true,
        primaryMethod: assumption.primaryValuationMethod || 'perpetuity'
      });

      dcfModel = await FinancialModel.create({
        projectId,
        modelType: 'dcf',
        version: 1,
        scenario,
        inputs: {
          wacc: dcfResults.assumptions.wacc,
          terminalGrowthRate: dcfResults.assumptions.terminalGrowthRate,
          exitMultiple: dcfResults.assumptions.exitMultiple
        },
        assumptionsSnapshot: assumption.toObject(),
        results: { dcf: dcfResults },
        status: 'valid',
        createdBy: req.user._id
      });
    }

    // 6. Fetch audit logs
    const auditLogs = await AuditLog.find({ projectId })
      .populate('userId', 'name email role')
      .sort({ timestamp: -1 })
      .lean();

    // 7. Build Excel workbook
    const workbook = await buildFinancialWorkbook({
      project,
      company,
      assumptions: assumption.toObject(),
      historicalStatements,
      threeStatementModel,
      dcfModel,
      auditLogs,
      scenario
    });

    // 8. Log export action to audit trail
    const safeProjectName = (project.projectName || 'Model').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `FinModelPro_${safeProjectName}_${scenario.toUpperCase()}_Financial_Model.xlsx`;

    await AuditLog.create({
      projectId,
      userId: req.user._id,
      modelId: threeStatementModel._id,
      action: 'export',
      field: 'Excel Workbook (.xlsx)',
      oldValue: 'N/A',
      newValue: `Generated ${filename} (Scenario: ${scenario.toUpperCase()})`,
      source: 'excel_export_engine'
    });

    // 9. Stream workbook as binary attachment
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
};

/**
 * Returns metadata and preview information for the export view
 */
const getExportPreview = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { scenario = 'base' } = req.query;

    const project = await Project.findOne({ _id: projectId, userId: req.user._id }).populate('companyId');
    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    const threeStatementModel = await FinancialModel.findOne({
      projectId,
      modelType: 'three-statement',
      scenario
    }).sort({ version: -1 });

    const dcfModel = await FinancialModel.findOne({
      projectId,
      modelType: 'dcf',
      scenario
    }).sort({ version: -1 });

    const auditCount = await AuditLog.countDocuments({ projectId });

    const preview = {
      projectName: project.projectName,
      company: project.companyId,
      scenario,
      baseCurrency: project.baseCurrency,
      historicalPeriods: project.historicalPeriods,
      forecastYears: project.forecastYears,
      hasThreeStatement: !!threeStatementModel,
      hasDCF: !!dcfModel,
      auditRecordsCount: auditCount,
      sheets: [
        { name: 'Executive Summary', status: 'ready', description: 'Mandate title, metadata & sheet directory' },
        { name: 'Assumptions', status: 'ready', description: 'Operational drivers, margin parameters, and WACC rates' },
        { name: 'Income Statement', status: 'ready', description: 'Integrated dynamic P&L with formula-driven projections' },
        { name: 'Balance Sheet', status: 'ready', description: 'Zero-plug balance check (Assets = Liabilities + Equity)' },
        { name: 'Cash Flow', status: 'ready', description: 'Operating (CFO), Investing (CFI), and Financing (CFF) cash flows' },
        { name: 'DCF Valuation', status: 'ready', description: 'Unlevered FCFF discounting, Gordon Growth, and per-share value' },
        { name: 'Sensitivity Analysis', status: 'ready', description: '2D matrix of WACC vs. Growth & WACC vs. Exit Multiple' },
        { name: 'Audit Trail', status: 'ready', description: `${auditCount} immutable operational logs recorded` }
      ],
      reconciliationStatus: threeStatementModel?.results?.threeStatement?.reconciliation?.status || 'balanced',
      discrepancy: threeStatementModel?.results?.threeStatement?.reconciliation?.maxDiscrepancy || 0
    };

    return ApiResponse.success(res, { preview }, 'Export preview retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  exportProjectWorkbook,
  getExportPreview
};
