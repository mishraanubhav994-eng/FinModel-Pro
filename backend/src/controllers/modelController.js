const FinancialModel = require('../models/FinancialModel');
const FinancialStatement = require('../models/FinancialStatement');
const Assumption = require('../models/Assumption');
const { Project, PROJECT_STATUSES } = require('../models/Project');
const AuditLog = require('../models/AuditLog');
const { generateThreeStatementModel } = require('../services/threeStatement/threeStatementIntegrator');
const { calculateDCFValuation } = require('../services/dcf/dcfValuationEngine');
const ApiResponse = require('../utils/apiResponse');

// Default scenario parameter presets
const SCENARIO_DEFAULTS = {
  base: {
    revenueGrowthRate: 0.12,
    cogsPercent: 0.58,
    opexPercent: 0.18,
    depreciationPercentOfPPE: 0.10,
    taxRate: 0.21,
    capexPercentOfRevenue: 0.08,
    arPercentOfRevenue: 0.12,
    inventoryPercentOfCOGS: 0.16,
    apPercentOfCOGS: 0.17,
    interestRate: 0.06
  },
  bull: {
    revenueGrowthRate: 0.18,
    cogsPercent: 0.54, // Higher gross margins
    opexPercent: 0.15, // Operating leverage
    depreciationPercentOfPPE: 0.09,
    taxRate: 0.21,
    capexPercentOfRevenue: 0.09,
    arPercentOfRevenue: 0.11,
    inventoryPercentOfCOGS: 0.15,
    apPercentOfCOGS: 0.18,
    interestRate: 0.055
  },
  bear: {
    revenueGrowthRate: 0.05,
    cogsPercent: 0.63, // Margin compression
    opexPercent: 0.22, // Cost inflation
    depreciationPercentOfPPE: 0.11,
    taxRate: 0.21,
    capexPercentOfRevenue: 0.06,
    arPercentOfRevenue: 0.14,
    inventoryPercentOfCOGS: 0.18,
    apPercentOfCOGS: 0.15,
    interestRate: 0.075
  }
};

const getOrCreateAssumptions = async (projectId, scenario = 'base', userId) => {
  let assumption = await Assumption.findOne({ projectId, scenario });
  if (!assumption) {
    const defaults = SCENARIO_DEFAULTS[scenario] || SCENARIO_DEFAULTS.base;
    assumption = await Assumption.create({
      projectId,
      scenario,
      ...defaults,
      updatedBy: userId
    });
  }
  return assumption;
};

const generateThreeStatement = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { scenario = 'base', overrides = {} } = req.body;

    const project = await Project.findOne({ _id: projectId, userId: req.user._id });
    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    // 1. Fetch approved historical statements
    const historicalStatements = await FinancialStatement.find({
      projectId,
      isApproved: true
    }).lean();

    // 2. Fetch or initialize assumptions
    let assumption = await getOrCreateAssumptions(projectId, scenario, req.user._id);

    // Apply any overrides passed in request body
    if (Object.keys(overrides).length > 0) {
      Object.assign(assumption, overrides);
      await assumption.save();
    }

    // 3. Execute deterministic three-statement calculation engine
    const results = generateThreeStatementModel({
      historicalStatements,
      historicalPeriods: project.historicalPeriods,
      forecastYearsCount: project.forecastYears || 5,
      assumptions: assumption.toObject()
    });

    // 4. Determine snapshot version
    const latestModel = await FinancialModel.findOne({ projectId, modelType: 'three-statement' })
      .sort({ version: -1 });
    const nextVersion = latestModel ? latestModel.version + 1 : 1;

    // 5. Save model snapshot
    const financialModel = await FinancialModel.create({
      projectId,
      modelType: 'three-statement',
      version: nextVersion,
      scenario,
      inputs: {
        historicalPeriods: project.historicalPeriods,
        forecastYearsCount: project.forecastYears
      },
      assumptionsSnapshot: assumption.toObject(),
      results: {
        threeStatement: results
      },
      status: results.status,
      createdBy: req.user._id
    });

    // Advance project status to model_generated if currently data_uploaded or draft
    if (project.status === PROJECT_STATUSES.DRAFT || project.status === PROJECT_STATUSES.DATA_UPLOADED) {
      project.status = PROJECT_STATUSES.MODEL_GENERATED;
      await project.save();
    }

    // Log to audit history
    await AuditLog.create({
      projectId,
      userId: req.user._id,
      modelId: financialModel._id,
      action: 'recalculate',
      field: 'Three-Statement Model Generated',
      oldValue: latestModel ? `v${latestModel.version}` : 'None',
      newValue: `v${nextVersion} (${scenario} scenario)`,
      source: 'recalculation_engine'
    });

    return ApiResponse.success(
      res,
      {
        model: financialModel,
        assumptions: assumption
      },
      'Three-statement financial model generated successfully',
      201
    );
  } catch (error) {
    next(error);
  }
};

const getProjectModels = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;

    const models = await FinancialModel.find({ projectId, createdBy: req.user._id })
      .select('modelType version scenario status createdAt')
      .sort({ createdAt: -1 })
      .lean();

    return ApiResponse.success(res, { models }, 'Financial models retrieved');
  } catch (error) {
    next(error);
  }
};

const getModelById = async (req, res, next) => {
  try {
    const { modelId } = req.params;

    const model = await FinancialModel.findOne({ _id: modelId, createdBy: req.user._id })
      .populate('projectId', 'projectName baseCurrency forecastYears historicalPeriods companyId')
      .lean();

    if (!model) {
      return ApiResponse.error(res, 'Model snapshot not found or access denied', 404, 'NOT_FOUND');
    }

    return ApiResponse.success(res, { model }, 'Model snapshot retrieved');
  } catch (error) {
    next(error);
  }
};

const getAssumptions = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { scenario = 'base' } = req.query;

    const assumption = await getOrCreateAssumptions(projectId, scenario, req.user._id);

    return ApiResponse.success(res, { assumptions: assumption }, 'Scenario assumptions retrieved');
  } catch (error) {
    next(error);
  }
};

const updateAssumptions = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { scenario = 'base', ...updates } = req.body;

    const project = await Project.findOne({ _id: projectId, userId: req.user._id });
    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    let assumption = await getOrCreateAssumptions(projectId, scenario, req.user._id);

    // Save previous snapshot for audit logging
    const previousSnapshot = { ...assumption.toObject() };

    Object.assign(assumption, updates);
    assumption.updatedBy = req.user._id;
    await assumption.save();

    // Immediately recalculate three-statement model
    const historicalStatements = await FinancialStatement.find({
      projectId,
      isApproved: true
    }).lean();

    const results = generateThreeStatementModel({
      historicalStatements,
      historicalPeriods: project.historicalPeriods,
      forecastYearsCount: project.forecastYears || 5,
      assumptions: assumption.toObject()
    });

    const latestModel = await FinancialModel.findOne({ projectId, modelType: 'three-statement' })
      .sort({ version: -1 });
    const nextVersion = latestModel ? latestModel.version + 1 : 1;

    const financialModel = await FinancialModel.create({
      projectId,
      modelType: 'three-statement',
      version: nextVersion,
      scenario,
      inputs: {
        historicalPeriods: project.historicalPeriods,
        forecastYearsCount: project.forecastYears
      },
      assumptionsSnapshot: assumption.toObject(),
      results: {
        threeStatement: results
      },
      status: results.status,
      createdBy: req.user._id
    });

    // Log changed fields to audit trail
    const changedFields = Object.keys(updates);
    await AuditLog.create({
      projectId,
      userId: req.user._id,
      modelId: financialModel._id,
      action: 'update',
      field: `Assumptions Updated (${changedFields.join(', ')})`,
      oldValue: JSON.stringify(changedFields.map(f => `${f}: ${previousSnapshot[f]}`)),
      newValue: JSON.stringify(changedFields.map(f => `${f}: ${updates[f]}`)),
      source: 'recalculation_engine'
    });

    return ApiResponse.success(
      res,
      {
        model: financialModel,
        assumptions: assumption
      },
      'Assumptions updated and financial model recalculated'
    );
  } catch (error) {
    next(error);
  }
};

const generateDCF = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const {
      scenario = 'base',
      wacc,
      terminalGrowthRate,
      exitMultiple,
      sharesOutstanding,
      midYearConvention = true,
      primaryMethod = 'perpetuity',
      waccParameters
    } = req.body;

    const project = await Project.findOne({ _id: projectId, userId: req.user._id });
    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    // 1. Fetch or generate the latest 3-statement model for this scenario
    let threeStatementModel = await FinancialModel.findOne({
      projectId,
      modelType: 'three-statement',
      scenario
    }).sort({ version: -1 });

    let assumption = await getOrCreateAssumptions(projectId, scenario, req.user._id);

    if (!threeStatementModel) {
      const historicalStatements = await FinancialStatement.find({
        projectId,
        isApproved: true
      }).lean();

      const threeStResults = generateThreeStatementModel({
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
        results: { threeStatement: threeStResults },
        status: threeStResults.status,
        createdBy: req.user._id
      });
    }

    // Update assumption fields if provided
    if (wacc !== undefined) assumption.wacc = wacc;
    if (terminalGrowthRate !== undefined) assumption.terminalGrowthRate = terminalGrowthRate;
    if (exitMultiple !== undefined) assumption.exitMultiple = exitMultiple;
    if (sharesOutstanding !== undefined) assumption.sharesOutstanding = sharesOutstanding;
    if (midYearConvention !== undefined) assumption.midYearConvention = midYearConvention;
    if (primaryMethod !== undefined) assumption.primaryValuationMethod = primaryMethod;
    if (waccParameters) {
      if (waccParameters.riskFreeRate !== undefined) assumption.riskFreeRate = waccParameters.riskFreeRate;
      if (waccParameters.beta !== undefined) assumption.beta = waccParameters.beta;
      if (waccParameters.equityRiskPremium !== undefined) assumption.equityRiskPremium = waccParameters.equityRiskPremium;
      if (waccParameters.costOfDebt !== undefined) assumption.costOfDebt = waccParameters.costOfDebt;
      if (waccParameters.equityWeight !== undefined) assumption.equityWeight = waccParameters.equityWeight;
      if (waccParameters.debtWeight !== undefined) assumption.debtWeight = waccParameters.debtWeight;
    }
    await assumption.save();

    // 2. Execute DCF valuation engine
    const dcfResults = calculateDCFValuation({
      threeStatementModel: threeStatementModel.results.threeStatement,
      waccInput: assumption.wacc,
      waccParameters: waccParameters || {
        riskFreeRate: assumption.riskFreeRate,
        beta: assumption.beta,
        equityRiskPremium: assumption.equityRiskPremium,
        costOfDebt: assumption.costOfDebt,
        taxRate: assumption.taxRate,
        equityWeight: assumption.equityWeight,
        debtWeight: assumption.debtWeight
      },
      terminalGrowthRate: assumption.terminalGrowthRate,
      exitMultiple: assumption.exitMultiple,
      sharesOutstanding: assumption.sharesOutstanding,
      midYearConvention: assumption.midYearConvention,
      primaryMethod: assumption.primaryValuationMethod
    });

    // 3. Save DCF model snapshot
    const latestDCF = await FinancialModel.findOne({ projectId, modelType: 'dcf' }).sort({ version: -1 });
    const nextVersion = latestDCF ? latestDCF.version + 1 : 1;

    const dcfModel = await FinancialModel.create({
      projectId,
      modelType: 'dcf',
      version: nextVersion,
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

    // 4. Log to Audit Trail
    await AuditLog.create({
      projectId,
      userId: req.user._id,
      modelId: dcfModel._id,
      action: 'recalculate',
      field: 'DCF Valuation Executed',
      oldValue: latestDCF ? `Implied Price $${latestDCF.results?.dcf?.valuationSummary?.impliedSharePrice}` : 'None',
      newValue: `Implied Share Price: $${dcfResults.valuationSummary.impliedSharePrice} (EV: $${dcfResults.valuationSummary.enterpriseValue.toLocaleString()})`,
      source: 'recalculation_engine'
    });

    return ApiResponse.success(
      res,
      {
        model: dcfModel,
        dcf: dcfResults,
        assumptions: assumption
      },
      'DCF valuation executed successfully',
      201
    );
  } catch (error) {
    next(error);
  }
};

const getDCF = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { scenario = 'base' } = req.query;

    const project = await Project.findOne({ _id: projectId, userId: req.user._id });
    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    const latestDCF = await FinancialModel.findOne({
      projectId,
      modelType: 'dcf',
      scenario
    }).sort({ version: -1 });

    const assumption = await getOrCreateAssumptions(projectId, scenario, req.user._id);

    if (latestDCF) {
      return ApiResponse.success(
        res,
        {
          model: latestDCF,
          dcf: latestDCF.results.dcf,
          assumptions: assumption
        },
        'DCF valuation retrieved'
      );
    }

    // If no existing DCF, generate on the fly
    return await generateDCF(req, res, next);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateThreeStatement,
  generateDCF,
  getDCF,
  getProjectModels,
  getModelById,
  getAssumptions,
  updateAssumptions
};
