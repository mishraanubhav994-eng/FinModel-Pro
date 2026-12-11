const FinancialModel = require('../models/FinancialModel');
const { Project } = require('../models/Project');
const ApiResponse = require('../utils/apiResponse');

/**
 * Returns global financial models directory across all projects
 */
const getGlobalFinancialModels = async (req, res, next) => {
  try {
    const { modelType, scenario, status, page = 1, limit = 50, search } = req.query;

    // Find all projects belonging to the user
    const userProjects = await Project.find({ userId: req.user._id }).select('_id projectName companyId').lean();
    const projectIds = userProjects.map((p) => p._id);

    const query = { projectId: { $in: projectIds } };
    if (modelType && modelType !== 'all') query.modelType = modelType;
    if (scenario && scenario !== 'all') query.scenario = scenario;
    if (status && status !== 'all') query.status = status;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const totalCount = await FinancialModel.countDocuments(query);

    const models = await FinancialModel.find(query)
      .populate({
        path: 'projectId',
        select: 'projectName baseCurrency forecastYears historicalPeriods companyId',
        populate: {
          path: 'companyId',
          select: 'name industry currency'
        }
      })
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .lean();

    // Metrics summary
    const summaryAgg = await FinancialModel.aggregate([
      { $match: { projectId: { $in: projectIds } } },
      { $group: { _id: '$modelType', count: { $sum: 1 } } }
    ]);

    const stats = {
      total: totalCount,
      threeStatement: 0,
      dcf: 0,
      lbo: 0
    };

    summaryAgg.forEach((item) => {
      if (item._id === 'three-statement') stats.threeStatement = item.count;
      else if (item._id === 'dcf') stats.dcf = item.count;
      else if (item._id === 'lbo') stats.lbo = item.count;
    });

    return ApiResponse.success(
      res,
      {
        models,
        stats,
        pagination: {
          total: totalCount,
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          totalPages: Math.ceil(totalCount / parseInt(limit, 10))
        }
      },
      'Financial models directory retrieved'
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getGlobalFinancialModels
};
