const UploadedFile = require('../models/UploadedFile');
const FinancialStatement = require('../models/FinancialStatement');
const { Project, PROJECT_STATUSES } = require('../models/Project');
const AuditLog = require('../models/AuditLog');
const { FINANCIAL_CATEGORIES, STATEMENT_TYPES } = require('../constants/financialCategories');
const { validateStatementPeriod } = require('../services/validation/financialReconciliationService');
const ApiResponse = require('../utils/apiResponse');

/**
 * Helper to build normalized statements across all periods based on file rows & mappings
 */
const buildNormalizedStatements = (uploadedFile) => {
  const { parsedSheets, mappings, detectedPeriods } = uploadedFile;

  // Create mapping lookup: sourceRowKey -> mapping
  const mappingMap = {};
  mappings.forEach((m) => {
    if (m.targetCategory && m.targetCategory !== 'none') {
      mappingMap[m.sourceRowKey] = m;
    }
  });

  // Structure: statementType -> period -> { categoryKey: value }
  const normalized = {
    [STATEMENT_TYPES.INCOME_STATEMENT]: {},
    [STATEMENT_TYPES.BALANCE_SHEET]: {},
    [STATEMENT_TYPES.CASH_FLOW]: {}
  };

  detectedPeriods.forEach((period) => {
    normalized[STATEMENT_TYPES.INCOME_STATEMENT][period] = {};
    normalized[STATEMENT_TYPES.BALANCE_SHEET][period] = {};
    normalized[STATEMENT_TYPES.CASH_FLOW][period] = {};
  });

  // Populate from parsed sheets
  parsedSheets.forEach((sheet) => {
    sheet.rows.forEach((row) => {
      const mapping = mappingMap[row.sourceRowKey];
      if (mapping && mapping.targetCategory) {
        const catInfo = FINANCIAL_CATEGORIES[mapping.targetCategory];
        const stType = catInfo ? catInfo.statementType : (mapping.statementType || STATEMENT_TYPES.INCOME_STATEMENT);

        if (normalized[stType]) {
          detectedPeriods.forEach((period) => {
            const rawVal = row.values[period];
            if (rawVal !== undefined) {
              normalized[stType][period][mapping.targetCategory] = rawVal;
            }
          });
        }
      }
    });
  });

  return normalized;
};

const saveMappings = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { fileId, mappings } = req.body;

    const file = await UploadedFile.findOne({ _id: fileId, projectId, uploadedBy: req.user._id });
    if (!file) {
      return ApiResponse.error(res, 'Uploaded file not found or access denied', 404, 'NOT_FOUND');
    }

    if (!Array.isArray(mappings)) {
      return ApiResponse.error(res, 'Mappings must be an array of category assignments', 400, 'BAD_REQUEST');
    }

    file.mappings = mappings;
    file.uploadStatus = 'mapped';
    await file.save();

    return ApiResponse.success(res, { mappings: file.mappings }, 'Financial mappings updated successfully');
  } catch (error) {
    next(error);
  }
};

const getProjectFinancials = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;

    const project = await Project.findOne({ _id: projectId, userId: req.user._id });
    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    // Check if approved statements exist first
    const approvedStatements = await FinancialStatement.find({ projectId }).lean();

    if (approvedStatements.length > 0) {
      // Group by statementType
      const statementsByType = {
        [STATEMENT_TYPES.INCOME_STATEMENT]: {},
        [STATEMENT_TYPES.BALANCE_SHEET]: {},
        [STATEMENT_TYPES.CASH_FLOW]: {}
      };
      const validations = [];

      approvedStatements.forEach((st) => {
        if (!statementsByType[st.statementType]) statementsByType[st.statementType] = {};
        statementsByType[st.statementType][st.financialPeriod] = st.lineItems;
        if (st.validationSummary) {
          validations.push(st.validationSummary);
        }
      });

      return ApiResponse.success(
        res,
        {
          isApproved: true,
          periods: project.historicalPeriods,
          statements: statementsByType,
          validations
        },
        'Approved financial statements retrieved'
      );
    }

    // Otherwise, build preview from latest mapped uploaded file
    const latestFile = await UploadedFile.findOne({ projectId, uploadedBy: req.user._id })
      .sort({ createdAt: -1 });

    if (!latestFile) {
      return ApiResponse.success(
        res,
        {
          isApproved: false,
          periods: project.historicalPeriods,
          statements: null,
          validations: []
        },
        'No statements imported yet'
      );
    }

    const normalized = buildNormalizedStatements(latestFile);
    const validations = [];

    // Run reconciliation validation across periods
    latestFile.detectedPeriods.forEach((period) => {
      const mergedPeriodData = {
        ...(normalized[STATEMENT_TYPES.INCOME_STATEMENT][period] || {}),
        ...(normalized[STATEMENT_TYPES.BALANCE_SHEET][period] || {}),
        ...(normalized[STATEMENT_TYPES.CASH_FLOW][period] || {})
      };
      const val = validateStatementPeriod(period, mergedPeriodData);
      validations.push(val);
    });

    return ApiResponse.success(
      res,
      {
        isApproved: false,
        fileId: latestFile._id,
        fileName: latestFile.fileName,
        periods: latestFile.detectedPeriods,
        statements: normalized,
        validations
      },
      'Financial statements preview generated from mapped workbook'
    );
  } catch (error) {
    next(error);
  }
};

const approveFinancials = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { fileId } = req.body;

    const [project, file] = await Promise.all([
      Project.findOne({ _id: projectId, userId: req.user._id }),
      UploadedFile.findOne({ _id: fileId, projectId, uploadedBy: req.user._id })
    ]);

    if (!project) {
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }
    if (!file) {
      return ApiResponse.error(res, 'Uploaded workbook not found or access denied', 404, 'NOT_FOUND');
    }

    const normalized = buildNormalizedStatements(file);
    const savedStatements = [];

    // Commit each period and statement type
    for (const [stType, periodsMap] of Object.entries(normalized)) {
      for (const [period, lineItems] of Object.entries(periodsMap)) {
        if (Object.keys(lineItems).length === 0) continue;

        const mergedPeriodData = {
          ...(normalized[STATEMENT_TYPES.INCOME_STATEMENT][period] || {}),
          ...(normalized[STATEMENT_TYPES.BALANCE_SHEET][period] || {}),
          ...(normalized[STATEMENT_TYPES.CASH_FLOW][period] || {})
        };
        const valSummary = validateStatementPeriod(period, mergedPeriodData);

        const st = await FinancialStatement.findOneAndUpdate(
          { projectId, statementType: stType, financialPeriod: period },
          {
            statementType: stType,
            financialPeriod: period,
            periodType: 'historical',
            currency: project.baseCurrency,
            lineItems,
            sourceFileId: file._id,
            isApproved: true,
            approvedBy: req.user._id,
            approvedAt: new Date(),
            validationSummary: valSummary
          },
          { upsert: true, new: true, runValidators: true }
        );
        savedStatements.push(st);
      }
    }

    // Transition project status to data_uploaded
    project.status = PROJECT_STATUSES.DATA_UPLOADED;
    if (file.detectedPeriods.length > 0) {
      project.historicalPeriods = file.detectedPeriods;
    }
    await project.save();

    // Log to Audit Trail
    await AuditLog.create({
      projectId,
      userId: req.user._id,
      action: 'approve',
      field: 'Historical Statements Approved',
      oldValue: 'Draft Imported Workbook',
      newValue: `Approved ${savedStatements.length} statements from file: ${file.fileName}`,
      source: 'user_action'
    });

    return ApiResponse.success(
      res,
      { count: savedStatements.length, status: project.status },
      'Historical financial statements approved and committed successfully'
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  saveMappings,
  getProjectFinancials,
  approveFinancials
};
