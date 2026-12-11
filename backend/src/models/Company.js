const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      index: true
    },
    industry: {
      type: String,
      required: [true, 'Industry is required'],
      trim: true
    },
    currency: {
      type: String,
      default: 'USD',
      trim: true,
      uppercase: true
    },
    country: {
      type: String,
      default: 'United States',
      trim: true
    },
    fiscalYearEnd: {
      type: String,
      default: '12-31',
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

companySchema.index({ name: 1, createdBy: 1 });

const Company = mongoose.model('Company', companySchema);
module.exports = Company;
