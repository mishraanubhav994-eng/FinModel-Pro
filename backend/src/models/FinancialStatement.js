const mongoose = require('mongoose');

const financialStatementSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true
    },
    statementType: {
      type: String,
      enum: ['income_statement', 'balance_sheet', 'cash_flow'],
      required: true
    },
    financialPeriod: {
      type: String,
      required: true
    },
    periodType: {
      type: String,
      enum: ['historical', 'forecast'],
      default: 'historical'
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true
    },
    lineItems: {
      type: Map,
      of: Number,
      default: {}
    },
    sourceFileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UploadedFile'
    },
    isApproved: {
      type: Boolean,
      default: false
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: {
      type: Date
    },
    validationSummary: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

// Compound unique index so one project cannot have duplicate statements for the same period and type
financialStatementSchema.index(
  { projectId: 1, statementType: 1, financialPeriod: 1 },
  { unique: true }
);

const FinancialStatement = mongoose.model('FinancialStatement', financialStatementSchema);
module.exports = FinancialStatement;
