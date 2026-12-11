const { Project } = require('../models/Project');
const Company = require('../models/Company');
const FinancialModel = require('../models/FinancialModel');
const AuditLog = require('../models/AuditLog');
const ApiResponse = require('../utils/apiResponse');

const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Filter by user (or organization)
    const userQuery = { userId };
    const companyQuery = { createdBy: userId };

    const [
      totalProjects,
      totalCompanies,
      totalModels,
      recentProjects,
      recentModels,
      recentAuditLogs
    ] = await Promise.all([
      Project.countDocuments(userQuery),
      Company.countDocuments(companyQuery),
      FinancialModel.countDocuments({ createdBy: userId }),
      Project.find(userQuery)
        .populate('companyId', 'name industry currency')
        .sort({ updatedAt: -1 })
        .limit(5)
        .lean(),
      FinancialModel.find({ createdBy: userId })
        .populate({
          path: 'projectId',
          select: 'projectName companyId',
          populate: { path: 'companyId', select: 'name' }
        })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      AuditLog.find({ userId })
        .sort({ timestamp: -1 })
        .limit(8)
        .lean()
    ]);

    // Status breakdown for projects
    const statusAgg = await Project.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const statusCounts = {
      draft: 0,
      data_uploaded: 0,
      under_review: 0,
      model_generated: 0,
      completed: 0
    };

    statusAgg.forEach(item => {
      if (statusCounts[item._id] !== undefined) {
        statusCounts[item._id] = item.count;
      }
    });

    return ApiResponse.success(
      res,
      {
        kpis: {
          totalProjects,
          totalCompanies,
          totalModels,
          totalActivities: recentAuditLogs.length
        },
        statusBreakdown: [
          { status: 'Draft', count: statusCounts.draft },
          { status: 'Data Uploaded', count: statusCounts.data_uploaded },
          { status: 'Under Review', count: statusCounts.under_review },
          { status: 'Model Generated', count: statusCounts.model_generated },
          { status: 'Completed', count: statusCounts.completed }
        ],
        recentProjects,
        recentModels,
        recentActivities: recentAuditLogs
      },
      'Dashboard summary retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardSummary
};
