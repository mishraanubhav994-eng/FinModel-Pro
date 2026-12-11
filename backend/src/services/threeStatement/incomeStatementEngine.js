const Decimal = require('decimal.js');

/**
 * Deterministic Income Statement projection engine for a single period
 */
const calculateIncomeStatementPeriod = ({
  priorRevenue,
  growthRate,
  cogsPercent,
  opexPercent,
  beginningPPE,
  depreciationPercentOfPPE,
  beginningDebt,
  interestRate,
  taxRate
}) => {
  const dPriorRev = new Decimal(priorRevenue);
  const dGrowth = new Decimal(growthRate);
  const dCogsPct = new Decimal(cogsPercent);
  const dOpexPct = new Decimal(opexPercent);
  const dBegPPE = new Decimal(beginningPPE);
  const dDeprPct = new Decimal(depreciationPercentOfPPE);
  const dBegDebt = new Decimal(beginningDebt);
  const dInterestRate = new Decimal(interestRate);
  const dTaxRate = new Decimal(taxRate);

  // Revenue = Prior Revenue * (1 + growth)
  const revenue = dPriorRev.times(new Decimal(1).plus(dGrowth)).toDecimalPlaces(2);

  // COGS = Revenue * cogsPct
  const cogs = revenue.times(dCogsPct).toDecimalPlaces(2);

  // Gross Profit = Revenue - COGS
  const grossProfit = revenue.minus(cogs);

  // OpEx = Revenue * opexPct
  const opex = revenue.times(dOpexPct).toDecimalPlaces(2);

  // EBITDA = Gross Profit - OpEx
  const ebitda = grossProfit.minus(opex);

  // Depreciation & Amortization = Beginning PP&E * deprPct
  const depreciation = dBegPPE.times(dDeprPct).toDecimalPlaces(2);

  // EBIT = EBITDA - D&A
  const ebit = ebitda.minus(depreciation);

  // Interest Expense = Beginning Debt * interestRate (breaks circularity)
  const interestExpense = dBegDebt.times(dInterestRate).toDecimalPlaces(2);

  // EBT (Earnings Before Tax) = EBIT - Interest Expense
  const ebt = ebit.minus(interestExpense);

  // Taxes = EBT > 0 ? EBT * taxRate : 0
  const taxes = ebt.isPositive() ? ebt.times(dTaxRate).toDecimalPlaces(2) : new Decimal(0);

  // Net Income = EBT - Taxes
  const netIncome = ebt.minus(taxes);

  return {
    revenue: revenue.toNumber(),
    revenueGrowthRate: dGrowth.toNumber(),
    cogs: cogs.toNumber(),
    grossProfit: grossProfit.toNumber(),
    operatingExpenses: opex.toNumber(),
    ebitda: ebitda.toNumber(),
    depreciationAmortization: depreciation.toNumber(),
    ebit: ebit.toNumber(),
    interestExpense: interestExpense.toNumber(),
    ebt: ebt.toNumber(),
    taxes: taxes.toNumber(),
    netIncome: netIncome.toNumber()
  };
};

module.exports = {
  calculateIncomeStatementPeriod
};
