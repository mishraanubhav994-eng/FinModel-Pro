const Company = require('../models/Company');
const { Project } = require('../models/Project');
const ApiResponse = require('../utils/apiResponse');

const createCompany = async (req, res, next) => {
  try {
    const { name, industry, currency, country, fiscalYearEnd, description } = req.body;

    const company = await Company.create({
      name,
      industry,
      currency: currency.toUpperCase(),
      country,
      fiscalYearEnd,
      description: description || '',
      createdBy: req.user._id
    });

    return ApiResponse.success(res, { company }, 'Company created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getCompanies = async (req, res, next) => {
  try {
    const { search, industry, sort = 'name' } = req.query;

    const filter = { createdBy: req.user._id };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { industry: { $regex: search, $options: 'i' } },
        { country: { $regex: search, $options: 'i' } }
      ];
    }

    if (industry && industry !== 'all') {
      filter.industry = industry;
    }

    let sortOption = { name: 1 };
    if (sort === 'newest') sortOption = { createdAt: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };

    const companies = await Company.find(filter).sort(sortOption).lean();

    // Attach project count for each company
    const companyIds = companies.map(c => c._id);
    const projectCounts = await Project.aggregate([
      { $match: { companyId: { $in: companyIds } } },
      { $group: { _id: '$companyId', count: { $sum: 1 } } }
    ]);

    const countMap = {};
    projectCounts.forEach(pc => {
      countMap[pc._id.toString()] = pc.count;
    });

    const enrichedCompanies = companies.map(c => ({
      ...c,
      projectCount: countMap[c._id.toString()] || 0
    }));

    return ApiResponse.success(
      res,
      { companies: enrichedCompanies, total: enrichedCompanies.length },
      'Companies retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

const getCompanyById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const company = await Company.findOne({
      _id: id,
      createdBy: req.user._id
    }).lean();

    if (!company) {
      return ApiResponse.error(res, 'Company not found or access denied', 404, 'NOT_FOUND');
    }

    const projects = await Project.find({ companyId: id })
      .select('projectName status forecastYears baseCurrency updatedAt')
      .sort({ updatedAt: -1 })
      .lean();

    return ApiResponse.success(
      res,
      { company: { ...company, projects, projectCount: projects.length } },
      'Company details retrieved'
    );
  } catch (error) {
    next(error);
  }
};

const updateCompany = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (updates.currency) {
      updates.currency = updates.currency.toUpperCase();
    }

    const company = await Company.findOneAndUpdate(
      { _id: id, createdBy: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!company) {
      return ApiResponse.error(res, 'Company not found or access denied', 404, 'NOT_FOUND');
    }

    return ApiResponse.success(res, { company }, 'Company updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteCompany = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if company exists and belongs to user
    const company = await Company.findOne({ _id: id, createdBy: req.user._id });
    if (!company) {
      return ApiResponse.error(res, 'Company not found or access denied', 404, 'NOT_FOUND');
    }

    // Check for associated projects
    const associatedProjectsCount = await Project.countDocuments({ companyId: id });
    if (associatedProjectsCount > 0) {
      return ApiResponse.error(
        res,
        `Cannot delete company: ${associatedProjectsCount} financial project(s) depend on it. Please reassign or delete those projects first.`,
        400,
        'HAS_DEPENDENT_PROJECTS'
      );
    }

    await Company.findByIdAndDelete(id);

    return ApiResponse.success(res, null, 'Company deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCompany,
  getCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany
};
