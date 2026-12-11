const path = require('path');
const fs = require('fs');
const UploadedFile = require('../models/UploadedFile');
const { Project } = require('../models/Project');
const { parseFinancialFile } = require('../services/fileParser/excelParserService');
const { generateProposedMappings } = require('../services/financialMapper/mappingService');
const ApiResponse = require('../utils/apiResponse');

const uploadFile = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;

    // Verify project belongs to user
    const project = await Project.findOne({ _id: projectId, userId: req.user._id });
    if (!project) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return ApiResponse.error(res, 'Project not found or access denied', 404, 'NOT_FOUND');
    }

    if (!req.file) {
      return ApiResponse.error(res, 'No file uploaded. Please provide an .xlsx, .xls, or .csv workbook.', 400, 'NO_FILE');
    }

    const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');

    // Parse the uploaded workbook
    let parsedData;
    try {
      parsedData = await parseFinancialFile(req.file.path);
    } catch (parseErr) {
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return ApiResponse.error(res, `Failed to parse spreadsheet: ${parseErr.message}`, 422, 'PARSE_ERROR');
    }

    const { parsedSheets, detectedPeriods } = parsedData;

    // Run heuristic mapping engine
    const proposedMappings = generateProposedMappings(parsedSheets);

    // Save uploaded file record
    const uploadedFile = await UploadedFile.create({
      projectId,
      fileName: req.file.originalname,
      fileType: ext,
      fileSize: req.file.size,
      storageKey: req.file.path,
      uploadStatus: 'parsed',
      detectedPeriods,
      parsedSheets,
      mappings: proposedMappings,
      uploadedBy: req.user._id
    });

    // Update project historical periods if detected periods match or add new ones
    if (detectedPeriods.length > 0) {
      const mergedPeriods = Array.from(new Set([...project.historicalPeriods, ...detectedPeriods])).sort();
      project.historicalPeriods = mergedPeriods;
      await project.save();
    }

    return ApiResponse.success(
      res,
      {
        fileId: uploadedFile._id,
        fileName: uploadedFile.fileName,
        detectedPeriods,
        sheetsCount: parsedSheets.length,
        mappings: proposedMappings,
        sheetsSummary: parsedSheets.map(s => ({ sheetName: s.sheetName, rowCount: s.rows.length }))
      },
      'Financial statement workbook parsed and mapped successfully',
      201
    );
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

const getProjectFiles = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;

    const files = await UploadedFile.find({ projectId, uploadedBy: req.user._id })
      .select('fileName fileType fileSize uploadStatus detectedPeriods createdAt')
      .sort({ createdAt: -1 })
      .lean();

    return ApiResponse.success(res, { files }, 'Project files retrieved');
  } catch (error) {
    next(error);
  }
};

const getFilePreview = async (req, res, next) => {
  try {
    const { fileId } = req.params;

    const file = await UploadedFile.findOne({ _id: fileId, uploadedBy: req.user._id }).lean();
    if (!file) {
      return ApiResponse.error(res, 'Uploaded file not found or access denied', 404, 'NOT_FOUND');
    }

    return ApiResponse.success(
      res,
      {
        fileId: file._id,
        fileName: file.fileName,
        detectedPeriods: file.detectedPeriods,
        parsedSheets: file.parsedSheets,
        mappings: file.mappings
      },
      'File preview and mappings retrieved'
    );
  } catch (error) {
    next(error);
  }
};

const deleteFile = async (req, res, next) => {
  try {
    const { fileId } = req.params;

    const file = await UploadedFile.findOne({ _id: fileId, uploadedBy: req.user._id });
    if (!file) {
      return ApiResponse.error(res, 'File not found or access denied', 404, 'NOT_FOUND');
    }

    // Clean up physical file on disk
    if (file.storageKey && fs.existsSync(file.storageKey)) {
      try {
        fs.unlinkSync(file.storageKey);
      } catch (e) {
        // Continue even if physical file deletion fails
      }
    }

    await UploadedFile.findByIdAndDelete(fileId);

    return ApiResponse.success(res, null, 'Uploaded file removed successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadFile,
  getProjectFiles,
  getFilePreview,
  deleteFile
};
