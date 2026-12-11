const mongoose = require('mongoose');

const assumptionSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true
    },
    scenario: {
      type: String,
      enum: ['base', 'bull', 'bear'],
      default: 'base'
    },
    // Core Operational Drivers (as fractions, e.g. 0.15 = 15%)
    revenueGrowthRate: {
      type: Number,
      required: true,
      default: 0.12 // 12% annual growth
    },
    cogsPercent: {
      type: Number,
      required: true,
      default: 0.58 // 58% of revenue (42% gross margin)
    },
    opexPercent: {
      type: Number,
      required: true,
      default: 0.18 // 18% of revenue
    },
    depreciationPercentOfPPE: {
      type: Number,
      required: true,
      default: 0.10 // 10% of PP&E
    },
    taxRate: {
      type: Number,
      required: true,
      default: 0.21 // 21% corporate tax rate
    },
    capexPercentOfRevenue: {
      type: Number,
      required: true,
      default: 0.08 // 8% of revenue
    },

    // Working Capital Drivers (% of revenue or COGS)
    arPercentOfRevenue: {
      type: Number,
      required: true,
      default: 0.12 // ~44 days DSO
    },
    inventoryPercentOfCOGS: {
      type: Number,
      required: true,
      default: 0.16 // ~58 days DIO
    },
    apPercentOfCOGS: {
      type: Number,
      required: true,
      default: 0.17 // ~62 days DPO
    },

    // Financing Drivers
    interestRate: {
      type: Number,
      required: true,
      default: 0.06 // 6.0% debt interest rate
    },
    annualDebtRepayment: {
      type: Number,
      default: 0 // Optional scheduled principal repayment
    },
    dividendPayoutRatio: {
      type: Number,
      default: 0 // % of Net Income distributed as dividends
    },

    // DCF Valuation Drivers
    wacc: {
      type: Number,
      default: 0.0925 // 9.25%
    },
    terminalGrowthRate: {
      type: Number,
      default: 0.025 // 2.50%
    },
    exitMultiple: {
      type: Number,
      default: 10.0 // 10.0x EBITDA
    },
    riskFreeRate: {
      type: Number,
      default: 0.0425 // 4.25% 10Y Treasury
    },
    beta: {
      type: Number,
      default: 1.15 // Levered equity beta
    },
    equityRiskPremium: {
      type: Number,
      default: 0.055 // 5.50% ERP
    },
    costOfDebt: {
      type: Number,
      default: 0.065 // 6.50% pre-tax debt yield
    },
    equityWeight: {
      type: Number,
      default: 0.75 // 75%
    },
    debtWeight: {
      type: Number,
      default: 0.25 // 25%
    },
    sharesOutstanding: {
      type: Number,
      default: 10000000 // 10M shares
    },
    midYearConvention: {
      type: Boolean,
      default: true
    },
    primaryValuationMethod: {
      type: String,
      enum: ['perpetuity', 'exit_multiple'],
      default: 'perpetuity'
    },

    // Period specific overrides (e.g. { '2024': { revenueGrowthRate: 0.15 }, '2025': { revenueGrowthRate: 0.10 } })
    periodOverrides: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

assumptionSchema.index({ projectId: 1, scenario: 1 }, { unique: true });

const Assumption = mongoose.model('Assumption', assumptionSchema);
module.exports = Assumption;
