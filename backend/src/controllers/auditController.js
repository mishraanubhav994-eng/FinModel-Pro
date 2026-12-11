const AuditLog = require('../models/AuditLog');
const mongoose = require('mongoose');
const { Project } = require('../models/Project');
const FinancialModel = require('../models/FinancialModel');
const Assumption = require('../models/Assumption');
const FinancialStatement = require('../models/FinancialStatement');
const { generateThreeStatementModel } = require('../services/threeStatement/threeStatementIntegrator');
const ApiResponse = require('../utils/apiResponse');

/**
 * Returns audit trail logs for a specific project
 */
const getProjectAuditLogs = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { action, source, page = 1, limit = 50 } = req.query;

    const project = await Project.findOne({ _id: projectId, userId: req.user._id });
    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    const query = { projectId };
    if (action && action !== 'all' && action !== 'undefined' && action !== 'null') query.action = action;
    if (source && source !== 'all' && source !== 'undefined' && source !== 'null') query.source = source;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const totalCount = await AuditLog.countDocuments(query);

    const logs = await AuditLog.find(query)
      .populate('userId', 'name email role')
      .populate('modelId', 'modelType version scenario')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .lean();

    return ApiResponse.success(
      res,
      {
        logs,
        pagination: {
          total: totalCount,
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          totalPages: Math.ceil(totalCount / parseInt(limit, 10))
        }
      },
      'Project audit logs retrieved'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Returns global organizational audit logs across all projects
 */
const getGlobalAuditLogs = async (req, res, next) => {
  try {
    const { action, projectId, page = 1, limit = 50, search } = req.query;

    // Get all user project IDs
    const userProjects = await Project.find({ userId: req.user._id }).select('_id projectName companyId').populate('companyId', 'name').lean();
    const projectIds = userProjects.map((p) => p._id);

    const query = { projectId: { $in: projectIds } };
    if (action && action !== 'all' && action !== 'undefined' && action !== 'null') query.action = action;
    if (projectId && projectId !== 'all' && projectId !== 'undefined' && projectId !== 'null') {
      if (mongoose.Types.ObjectId.isValid(projectId)) {
        query.projectId = projectId;
      }
    }

    if (search && search !== 'undefined' && search !== 'null' && search.trim() !== '') {
      query.$or = [
        { field: { $regex: search.trim(), $options: 'i' } },
        { source: { $regex: search.trim(), $options: 'i' } }
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const totalCount = await AuditLog.countDocuments(query);

    const logs = await AuditLog.find(query)
      .populate('projectId', 'projectName baseCurrency')
      .populate('userId', 'name email role')
      .populate('modelId', 'modelType version scenario')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .lean();

    // Summary statistics
    const statsAggregation = await AuditLog.aggregate([
      { $match: { projectId: { $in: projectIds } } },
      { $group: { _id: '$action', count: { $sum: 1 } } }
    ]);

    const stats = {
      totalEvents: totalCount,
      updates: 0,
      recalculations: 0,
      exports: 0,
      approvals: 0,
      creates: 0
    };

    statsAggregation.forEach((item) => {
      if (item._id === 'update') stats.updates = item.count;
      else if (item._id === 'recalculate') stats.recalculations = item.count;
      else if (item._id === 'export') stats.exports = item.count;
      else if (item._id === 'approve') stats.approvals = item.count;
      else if (item._id === 'create') stats.creates = item.count;
    });

    return ApiResponse.success(
      res,
      {
        logs,
        projects: userProjects,
        stats,
        pagination: {
          total: totalCount,
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          totalPages: Math.ceil(totalCount / parseInt(limit, 10))
        }
      },
      'Global audit trail retrieved'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Reverts project model state to a previously saved snapshot
 */
const revertToModelSnapshot = async (req, res, next) => {
  try {
    const { id: projectId, modelId } = req.params;

    const project = await Project.findOne({ _id: projectId, userId: req.user._id });
    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    const targetModel = await FinancialModel.findOne({ _id: modelId, projectId }).lean();
    if (!targetModel) {
      return ApiResponse.error(res, 'Target snapshot not found', 404, 'NOT_FOUND');
    }

    if (!targetModel.assumptionsSnapshot) {
      return ApiResponse.error(res, 'Snapshot does not contain assumptions data', 400, 'BAD_REQUEST');
    }

    // 1. Restore assumptions
    const snapshot = targetModel.assumptionsSnapshot;
    const scenario = targetModel.scenario || 'base';

    let currentAssumption = await Assumption.findOne({ projectId, scenario });
    if (!currentAssumption) {
      currentAssumption = new Assumption({ projectId, scenario });
    }

    const previousAssumptionState = currentAssumption.toObject();

    Object.assign(currentAssumption, {
      revenueGrowthRate: snapshot.revenueGrowthRate,
      cogsPercent: snapshot.cogsPercent,
      opexPercent: snapshot.opexPercent,
      depreciationPercentOfPPE: snapshot.depreciationPercentOfPPE,
      taxRate: snapshot.taxRate,
      capexPercentOfRevenue: snapshot.capexPercentOfRevenue,
      arPercentOfRevenue: snapshot.arPercentOfRevenue,
      inventoryPercentOfCOGS: snapshot.inventoryPercentOfCOGS,
      apPercentOfCOGS: snapshot.apPercentOfCOGS,
      interestRate: snapshot.interestRate,
      wacc: snapshot.wacc,
      terminalGrowthRate: snapshot.terminalGrowthRate,
      exitMultiple: snapshot.exitMultiple,
      sharesOutstanding: snapshot.sharesOutstanding,
      updatedBy: req.user._id
    });

    await currentAssumption.save();

    // 2. Re-run Three-Statement engine
    const historicalStatements = await FinancialStatement.find({ projectId, isApproved: true }).lean();
    const threeStResults = generateThreeStatementModel({
      historicalStatements,
      historicalPeriods: project.historicalPeriods,
      forecastYearsCount: project.forecastYears || 5,
      assumptions: currentAssumption.toObject()
    });

    // 3. Create a new version indicating rollback
    const latestModel = await FinancialModel.findOne({ projectId, modelType: 'three-statement' }).sort({ version: -1 });
    const newVersion = (latestModel?.version || 1) + 1;

    const restoredModel = await FinancialModel.create({
      projectId,
      modelType: 'three-statement',
      version: newVersion,
      scenario,
      inputs: targetModel.inputs,
      assumptionsSnapshot: currentAssumption.toObject(),
      results: { threeStatement: threeStResults },
      status: threeStResults.status,
      createdBy: req.user._id
    });

    // 4. Log the revert action in the audit trail
    await AuditLog.create({
      projectId,
      userId: req.user._id,
      modelId: restoredModel._id,
      action: 'revert',
      field: `Model Snapshot v${targetModel.version} Restored`,
      oldValue: `Active v${latestModel?.version}`,
      newValue: `Restored to v${targetModel.version} (Created v${newVersion})`,
      source: 'version_rollback_engine'
    });

    return ApiResponse.success(
      res,
      {
        restoredModel,
        assumptions: currentAssumption
      },
      `Successfully reverted to snapshot version ${targetModel.version}`
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjectAuditLogs,
  getGlobalAuditLogs,
  revertToModelSnapshot
};
