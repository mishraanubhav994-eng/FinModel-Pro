const mongoose = require('mongoose');

const PROJECT_STATUSES = {
  DRAFT: 'draft',
  DATA_UPLOADED: 'data_uploaded',
  UNDER_REVIEW: 'under_review',
  MODEL_GENERATED: 'model_generated',
  COMPLETED: 'completed'
};

const projectSchema = new mongoose.Schema(
  {
    projectName: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      index: true
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: [true, 'Company reference is required'],
      index: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true
    },
    historicalPeriods: {
      type: [String],
      default: ['2021', '2022', '2023']
    },
    forecastYears: {
      type: Number,
      default: 5,
      min: 1,
      max: 15
    },
    baseCurrency: {
      type: String,
      default: 'USD',
      uppercase: true
    },
    modelTypes: {
      type: [String],
      enum: ['three-statement', 'dcf', 'lbo'],
      default: ['three-statement', 'dcf']
    },
    status: {
      type: String,
      enum: Object.values(PROJECT_STATUSES),
      default: PROJECT_STATUSES.DRAFT,
      index: true
    }
  },
  {
    timestamps: true
  }
);

projectSchema.index({ userId: 1, createdAt: -1 });

const Project = mongoose.model('Project', projectSchema);
module.exports = { Project, PROJECT_STATUSES };
