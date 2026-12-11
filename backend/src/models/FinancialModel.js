const mongoose = require('mongoose');

const financialModelSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true
    },
    modelType: {
      type: String,
      enum: ['three-statement', 'dcf', 'lbo'],
      required: true
    },
    version: {
      type: Number,
      default: 1
    },
    scenario: {
      type: String,
      enum: ['base', 'bull', 'bear'],
      default: 'base'
    },
    inputs: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    assumptionsSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    results: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    status: {
      type: String,
      enum: ['valid', 'warning', 'reconciliation_failed'],
      default: 'valid'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

financialModelSchema.index({ projectId: 1, version: -1 });

const FinancialModel = mongoose.model('FinancialModel', financialModelSchema);
module.exports = FinancialModel;
