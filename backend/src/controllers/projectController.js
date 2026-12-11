const { Project, PROJECT_STATUSES } = require('../models/Project');
const Company = require('../models/Company');
const FinancialModel = require('../models/FinancialModel');
const AuditLog = require('../models/AuditLog');
const ApiResponse = require('../utils/apiResponse');

const createProject = async (req, res, next) => {
  try {
    const {
      projectName,
      companyId,
      historicalPeriods,
      forecastYears,
      baseCurrency,
      modelTypes,
      status
    } = req.body;

    // Verify company belongs to user
    const company = await Company.findOne({ _id: companyId, createdBy: req.user._id });
    if (!company) {
      return ApiResponse.error(res, 'Associated company not found or access denied', 404, 'COMPANY_NOT_FOUND');
    }

    const project = await Project.create({
      projectName,
      companyId,
      userId: req.user._id,
      historicalPeriods,
      forecastYears: forecastYears || 5,
      baseCurrency: (baseCurrency || company.currency || 'USD').toUpperCase(),
      modelTypes: modelTypes || ['three-statement', 'dcf'],
      status: status || PROJECT_STATUSES.DRAFT
    });

    // Record audit log
    await AuditLog.create({
      projectId: project._id,
      userId: req.user._id,
      action: 'create',
      field: 'Project Created',
      oldValue: null,
      newValue: projectName,
      source: 'user_action'
    });

    const populatedProject = await Project.findById(project._id).populate('companyId', 'name industry currency');

    return ApiResponse.success(res, { project: populatedProject }, 'Project created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getProjects = async (req, res, next) => {
  try {
    const { search, status, companyId, sort = 'updatedAt' } = req.query;

    const filter = { userId: req.user._id };

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (companyId && companyId !== 'all') {
      filter.companyId = companyId;
    }

    if (search) {
      filter.projectName = { $regex: search, $options: 'i' };
    }

    let sortOption = { updatedAt: -1 };
    if (sort === 'name') sortOption = { projectName: 1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };

    const projects = await Project.find(filter)
      .populate('companyId', 'name industry currency fiscalYearEnd')
      .sort(sortOption)
      .lean();

    return ApiResponse.success(
      res,
      { projects, total: projects.length },
      'Projects retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await Project.findOne({
      _id: id,
      userId: req.user._id
    })
      .populate('companyId', 'name industry currency fiscalYearEnd country description')
      .lean();

    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    // Fetch associated models and audit history
    const [models, auditLogs] = await Promise.all([
      FinancialModel.find({ projectId: id }).sort({ version: -1, createdAt: -1 }).lean(),
      AuditLog.find({ projectId: id })
        .populate('userId', 'name email role')
        .sort({ timestamp: -1 })
        .limit(20)
        .lean()
    ]);

    return ApiResponse.success(
      res,
      {
        project: {
          ...project,
          models,
          auditLogs,
          modelCount: models.length
        }
      },
      'Project details retrieved'
    );
  } catch (error) {
    next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existingProject = await Project.findOne({ _id: id, userId: req.user._id });
    if (!existingProject) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    // If company changed, verify ownership
    if (updates.companyId && updates.companyId !== existingProject.companyId.toString()) {
      const company = await Company.findOne({ _id: updates.companyId, createdBy: req.user._id });
      if (!company) {
        return ApiResponse.error(res, 'Associated company not found or access denied', 404, 'COMPANY_NOT_FOUND');
      }
    }

    if (updates.baseCurrency) {
      updates.baseCurrency = updates.baseCurrency.toUpperCase();
    }

    const updatedProject = await Project.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('companyId', 'name industry currency');

    // Audit changes
    const changedFields = Object.keys(updates);
    if (changedFields.length > 0) {
      await AuditLog.create({
        projectId: id,
        userId: req.user._id,
        action: 'update',
        field: changedFields.join(', '),
        oldValue: `Fields modified: ${changedFields.join(', ')}`,
        newValue: JSON.stringify(updates),
        source: 'user_action'
      });
    }

    return ApiResponse.success(res, { project: updatedProject }, 'Project updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await Project.findOne({ _id: id, userId: req.user._id });
    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    // Delete associated models and audit logs or cascade
    await Promise.all([
      Project.findByIdAndDelete(id),
      FinancialModel.deleteMany({ projectId: id }),
      AuditLog.deleteMany({ projectId: id })
    ]);

    return ApiResponse.success(res, null, 'Project and associated models removed successfully');
  } catch (error) {
    next(error);
  }
};

const duplicateProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    const sourceProject = await Project.findOne({ _id: id, userId: req.user._id }).lean();
    if (!sourceProject) {
      return ApiResponse.error(res, 'Source project not found or access denied', 404, 'NOT_FOUND');
    }

    const duplicatedProject = await Project.create({
      projectName: `${sourceProject.projectName} (Copy)`,
      companyId: sourceProject.companyId,
      userId: req.user._id,
      historicalPeriods: sourceProject.historicalPeriods,
      forecastYears: sourceProject.forecastYears,
      baseCurrency: sourceProject.baseCurrency,
      modelTypes: sourceProject.modelTypes,
      status: PROJECT_STATUSES.DRAFT
    });

    // Record audit trail
    await AuditLog.create({
      projectId: duplicatedProject._id,
      userId: req.user._id,
      action: 'create',
      field: 'Project Duplicated',
      oldValue: `Cloned from: ${sourceProject.projectName} (${sourceProject._id})`,
      newValue: duplicatedProject.projectName,
      source: 'user_action'
    });

    const populatedCopy = await Project.findById(duplicatedProject._id).populate('companyId', 'name industry currency');

    return ApiResponse.success(res, { project: populatedCopy }, 'Project duplicated successfully', 201);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  duplicateProject
};
