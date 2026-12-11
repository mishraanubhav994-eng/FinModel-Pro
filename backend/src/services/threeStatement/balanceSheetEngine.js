const Decimal = require('decimal.js');

/**
 * Deterministic Balance Sheet projection engine for a single period
 */
const calculateBalanceSheetPeriod = ({
  revenue,
  cogs,
  beginningPPE,
  capex,
  depreciation,
  beginningEquity,
  netIncome,
  dividends = 0,
  beginningDebt,
  debtChange = 0,
  arPercentOfRevenue,
  inventoryPercentOfCOGS,
  apPercentOfCOGS,
  priorOtherCurrentAssets = 0,
  priorOtherLiabilities = 0,
  endingCash
}) => {
  const dRev = new Decimal(revenue);
  const dCogs = new Decimal(cogs);
  const dBegPPE = new Decimal(beginningPPE);
  const dCapex = new Decimal(capex);
  const dDepr = new Decimal(depreciation);
  const dBegEq = new Decimal(beginningEquity);
  const dNetInc = new Decimal(netIncome);
  const dDiv = new Decimal(dividends);
  const dBegDebt = new Decimal(beginningDebt);
  const dDebtChange = new Decimal(debtChange);
  const dArPct = new Decimal(arPercentOfRevenue);
  const dInvPct = new Decimal(inventoryPercentOfCOGS);
  const dApPct = new Decimal(apPercentOfCOGS);
  const dOCA = new Decimal(priorOtherCurrentAssets);
  const dOtherLiab = new Decimal(priorOtherLiabilities);
  const dCash = new Decimal(endingCash);

  // 1. Current Assets
  const accountsReceivable = dRev.times(dArPct).toDecimalPlaces(2);
  const inventory = dCogs.times(dInvPct).toDecimalPlaces(2);
  const otherCurrentAssets = dOCA;
  const totalCurrentAssets = dCash.plus(accountsReceivable).plus(inventory).plus(otherCurrentAssets);

  // 2. Non-Current Assets: PP&E roll-forward = Beg PP&E + CapEx - D&A
  const ppe = dBegPPE.plus(dCapex).minus(dDepr).toDecimalPlaces(2);
  const totalAssets = totalCurrentAssets.plus(ppe);

  // 3. Current Liabilities
  const accountsPayable = dCogs.times(dApPct).toDecimalPlaces(2);
  const otherLiabilities = dOtherLiab;

  // 4. Debt roll-forward = Beg Debt + Debt Issuance - Debt Repayment
  const totalDebt = dBegDebt.plus(dDebtChange).toDecimalPlaces(2);
  const totalLiabilities = accountsPayable.plus(otherLiabilities).plus(totalDebt);

  // 5. Shareholders' Equity roll-forward = Beg Equity + Net Income - Dividends
  const shareholdersEquity = dBegEq.plus(dNetInc).minus(dDiv).toDecimalPlaces(2);
  const totalLiabilitiesAndEquity = totalLiabilities.plus(shareholdersEquity);

  // 6. Reconciliation verification check: Assets == Liabilities + Equity
  const discrepancy = totalAssets.minus(totalLiabilitiesAndEquity).toNumber();
  const isBalanced = Math.abs(discrepancy) <= 0.02; // strict 2 cents tolerance for standard rounding

  return {
    cash: dCash.toNumber(),
    accountsReceivable: accountsReceivable.toNumber(),
    inventory: inventory.toNumber(),
    otherCurrentAssets: otherCurrentAssets.toNumber(),
    totalCurrentAssets: totalCurrentAssets.toNumber(),
    ppe: ppe.toNumber(),
    totalAssets: totalAssets.toNumber(),
    accountsPayable: accountsPayable.toNumber(),
    shortTermDebt: 0,
    longTermDebt: totalDebt.toNumber(),
    totalDebt: totalDebt.toNumber(),
    otherLiabilities: otherLiabilities.toNumber(),
    totalLiabilities: totalLiabilities.toNumber(),
    shareholdersEquity: shareholdersEquity.toNumber(),
    totalLiabilitiesAndEquity: totalLiabilitiesAndEquity.toNumber(),
    isBalanced,
    discrepancy
  };
};

module.exports = {
  calculateBalanceSheetPeriod
};
