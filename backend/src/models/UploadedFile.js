const mongoose = require('mongoose');

const uploadedFileSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true
    },
    fileName: {
      type: String,
      required: true
    },
    fileType: {
      type: String,
      enum: ['xlsx', 'xls', 'csv'],
      required: true
    },
    fileSize: {
      type: Number,
      required: true
    },
    storageKey: {
      type: String,
      required: true
    },
    uploadStatus: {
      type: String,
      enum: ['pending', 'parsed', 'mapped', 'error'],
      default: 'pending'
    },
    detectedPeriods: {
      type: [String],
      default: []
    },
    parsedSheets: {
      type: [
        {
          sheetName: String,
          headers: [String],
          rows: [mongoose.Schema.Types.Mixed]
        }
      ],
      default: []
    },
    mappings: {
      type: [
        {
          sourceRowKey: String,
          sourceLabel: String,
          targetCategory: String,
          statementType: String,
          confidence: {
            type: String,
            enum: ['high', 'medium', 'low', 'unmapped'],
            default: 'unmapped'
          },
          confirmed: {
            type: Boolean,
            default: false
          }
        }
      ],
      default: []
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

uploadedFileSchema.index({ projectId: 1, createdAt: -1 });

const UploadedFile = mongoose.model('UploadedFile', uploadedFileSchema);
module.exports = UploadedFile;
