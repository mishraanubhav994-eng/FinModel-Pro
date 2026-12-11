const { Project } = require('../models/Project');
const FinancialModel = require('../models/FinancialModel');
const AuditLog = require('../models/AuditLog');
const { calculateLBOModel } = require('../services/lbo/lboEngine');
const ApiResponse = require('../utils/apiResponse');

/**
 * Executes Leveraged Buyout (LBO) Model and commits model snapshot
 */
const generateLBO = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const {
      scenario = 'base',
      entryEbitda: inputEbitda,
      entryMultiple = 10.0,
      seniorDebtMultiple = 4.0,
      subDebtMultiple = 1.5,
      seniorDebtInterestRate = 0.065,
      subDebtInterestRate = 0.095,
      exitMultiple = 10.0,
      holdingPeriodYears = 5,
      revenueGrowthRate = 0.10,
      ebitdaMargin = 0.24,
      cashSweepPercent = 0.80
    } = req.body;

    const project = await Project.findOne({ _id: projectId, userId: req.user._id });
    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    // Determine entry EBITDA from existing 3-statement model or fallback
    let baselineEbitda = inputEbitda;
    if (!baselineEbitda) {
      const threeStatementModel = await FinancialModel.findOne({
        projectId,
        modelType: 'three-statement'
      }).sort({ version: -1 });

      if (threeStatementModel?.results?.threeStatement?.incomeStatement) {
        const isData = threeStatementModel.results.threeStatement.incomeStatement;
        const periods = Object.keys(isData);
        // Find latest period
        const latestPeriod = periods[periods.length - 1];
        if (isData[latestPeriod]?.ebitda > 0) {
          baselineEbitda = isData[latestPeriod].ebitda;
        }
      }
    }

    if (!baselineEbitda || baselineEbitda <= 0) {
      baselineEbitda = 12000000; // $12M standard institutional default
    }

    // Execute LBO calculation engine
    const lboResults = calculateLBOModel({
      entryEbitda: baselineEbitda,
      entryMultiple,
      seniorDebtMultiple,
      subDebtMultiple,
      seniorDebtInterestRate,
      subDebtInterestRate,
      exitMultiple,
      holdingPeriodYears,
      revenueGrowthRate,
      ebitdaMargin,
      cashSweepPercent
    });

    // Save snapshot
    const latestLBO = await FinancialModel.findOne({ projectId, modelType: 'lbo' }).sort({ version: -1 });
    const nextVersion = (latestLBO?.version || 0) + 1;

    const lboModel = await FinancialModel.create({
      projectId,
      modelType: 'lbo',
      version: nextVersion,
      scenario,
      inputs: {
        entryEbitda: baselineEbitda,
        entryMultiple,
        seniorDebtMultiple,
        subDebtMultiple,
        exitMultiple,
        holdingPeriodYears
      },
      results: { lbo: lboResults },
      status: 'valid',
      createdBy: req.user._id
    });

    // Audit Log
    await AuditLog.create({
      projectId,
      userId: req.user._id,
      modelId: lboModel._id,
      action: 'recalculate',
      field: 'LBO Model Generated',
      oldValue: latestLBO ? `IRR: ${latestLBO.results?.lbo?.returnsSummary?.irr}%, MoIC: ${latestLBO.results?.lbo?.returnsSummary?.moic}x` : 'None',
      newValue: `IRR: ${lboResults.returnsSummary.irr}%, MoIC: ${lboResults.returnsSummary.moic}x (Exit EV: $${lboResults.returnsSummary.exitEnterpriseValue.toLocaleString()})`,
      source: 'recalculation_engine'
    });

    return ApiResponse.success(
      res,
      {
        lbo: lboResults,
        model: lboModel
      },
      'LBO valuation model generated successfully',
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieves the latest LBO model for a project
 */
const getLBO = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { scenario = 'base' } = req.query;

    const project = await Project.findOne({ _id: projectId, userId: req.user._id });
    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    const latestLBO = await FinancialModel.findOne({
      projectId,
      modelType: 'lbo',
      scenario
    }).sort({ version: -1 });

    if (latestLBO) {
      return ApiResponse.success(
        res,
        {
          lbo: latestLBO.results.lbo,
          model: latestLBO
        },
        'LBO valuation model retrieved'
      );
    }

    // Generate on the fly if none exists
    return await generateLBO(req, res, next);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateLBO,
  getLBO
};
