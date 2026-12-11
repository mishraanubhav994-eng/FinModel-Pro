const Decimal = require('decimal.js');
const { calculateIncomeStatementPeriod } = require('./incomeStatementEngine');
const { calculateBalanceSheetPeriod } = require('./balanceSheetEngine');
const { calculateCashFlowPeriod } = require('./cashFlowEngine');

/**
 * Computes Net Working Capital (NWC) = (AR + Inv + OCA) - (AP + OtherLiab)
 */
const computeNWC = (ar, inv, oca, ap, otherLiab) => {
  return new Decimal(ar)
    .plus(new Decimal(inv))
    .plus(new Decimal(oca))
    .minus(new Decimal(ap))
    .minus(new Decimal(otherLiab));
};

/**
 * Three-Statement Dynamic Integrator Engine
 * Interlinks Income Statement, Balance Sheet, and Cash Flow Statement
 * with strict zero-plug reconciliation.
 */
const generateThreeStatementModel = ({
  historicalStatements = [],
  historicalPeriods = [],
  forecastYearsCount = 5,
  assumptions
}) => {
  const isResults = {};
  const bsResults = {};
  const cfResults = {};
  const metrics = {};
  const reconciliation = [];

  // 1. Process Historical Periods Baseline
  // Sort periods ascending
  const sortedHistoricalPeriods = [...historicalPeriods].sort();

  let lastHistPeriod = null;
  let lastHistData = null;

  sortedHistoricalPeriods.forEach((period) => {
    const pIS = (historicalStatements.find(s => s.statementType === 'income_statement' && s.financialPeriod === period) || {}).lineItems || {};
    const pBS = (historicalStatements.find(s => s.statementType === 'balance_sheet' && s.financialPeriod === period) || {}).lineItems || {};
    const pCF = (historicalStatements.find(s => s.statementType === 'cash_flow' && s.financialPeriod === period) || {}).lineItems || {};

    const rev = Number(pIS.revenue || 0);
    const cogs = Number(pIS.cogs || 0);
    const gp = Number(pIS.gross_profit || (rev - cogs));
    const opex = Number(pIS.operating_expenses || 0);
    const ebitda = Number(pIS.ebitda || (gp - opex));
    const da = Number(pIS.depreciation_amortization || 0);
    const ebit = Number(pIS.ebit || (ebitda - da));
    const interest = Number(pIS.interest_expense || 0);
    const taxes = Number(pIS.taxes || 0);
    const netIncome = Number(pIS.net_income || (ebit - interest - taxes));

    isResults[period] = {
      period,
      periodType: 'historical',
      revenue: rev,
      revenueGrowthRate: 0,
      cogs,
      grossProfit: gp,
      operatingExpenses: opex,
      ebitda,
      depreciationAmortization: da,
      ebit,
      interestExpense: interest,
      ebt: ebit - interest,
      taxes,
      netIncome
    };

    const cash = Number(pBS.cash || 0);
    const ar = Number(pBS.accounts_receivable || 0);
    const inv = Number(pBS.inventory || 0);
    const oca = Number(pBS.other_current_assets || 0);
    const ppe = Number(pBS.ppe || 0);
    const totalAssets = Number(pBS.total_assets || (cash + ar + inv + oca + ppe));

    const ap = Number(pBS.accounts_payable || 0);
    const stDebt = Number(pBS.short_term_debt || 0);
    const ltDebt = Number(pBS.long_term_debt || 0);
    const totalDebt = stDebt + ltDebt;
    const otherLiab = Number(pBS.other_liabilities || 0);
    const totalLiab = Number(pBS.total_liabilities || (ap + totalDebt + otherLiab));
    const equity = Number(pBS.shareholders_equity || (totalAssets - totalLiab));

    const disc = totalAssets - (totalLiab + equity);

    bsResults[period] = {
      period,
      periodType: 'historical',
      cash,
      accountsReceivable: ar,
      inventory: inv,
      otherCurrentAssets: oca,
      totalCurrentAssets: cash + ar + inv + oca,
      ppe,
      totalAssets,
      accountsPayable: ap,
      shortTermDebt: stDebt,
      longTermDebt: ltDebt,
      totalDebt,
      otherLiabilities: otherLiab,
      totalLiabilities: totalLiab,
      shareholdersEquity: equity,
      totalLiabilitiesAndEquity: totalLiab + equity,
      isBalanced: Math.abs(disc) <= 0.05,
      discrepancy: disc
    };

    cfResults[period] = {
      period,
      periodType: 'historical',
      netIncome,
      depreciationAmortization: da,
      changeInWorkingCapital: Number(pCF.working_capital_change || 0),
      cashFlowFromOperations: Number(pCF.cash_flow_operations || (netIncome + da)),
      capex: Number(pCF.capex || 0),
      cashFlowFromInvesting: Number(pCF.cash_flow_investing || -Number(pCF.capex || 0)),
      debtIssuanceOrRepayment: 0,
      dividendsPaid: 0,
      cashFlowFromFinancing: Number(pCF.cash_flow_financing || 0),
      netChangeInCash: Number(pCF.net_change_cash || 0),
      beginningCash: cash,
      endingCash: cash
    };

    reconciliation.push({
      period,
      periodType: 'historical',
      totalAssets,
      totalLiabAndEquity: totalLiab + equity,
      discrepancy: disc,
      isBalanced: Math.abs(disc) <= 0.05
    });

    metrics[period] = {
      period,
      revenueGrowthRate: 0,
      grossMargin: rev > 0 ? gp / rev : 0,
      ebitdaMargin: rev > 0 ? ebitda / rev : 0,
      netMargin: rev > 0 ? netIncome / rev : 0,
      debtToEbitda: ebitda > 0 ? totalDebt / ebitda : 0,
      roe: equity > 0 ? netIncome / equity : 0
    };

    lastHistPeriod = period;
    lastHistData = {
      revenue: rev,
      ppe,
      equity,
      debt: totalDebt,
      cash,
      ar,
      inv,
      oca,
      ap,
      otherLiab,
      nwc: computeNWC(ar, inv, oca, ap, otherLiab)
    };
  });

  // Fallback defaults if no historical statements exist
  if (!lastHistData || lastHistData.revenue === 0) {
    lastHistPeriod = '2023';
    lastHistData = {
      revenue: 40000000,
      ppe: 20000000,
      equity: 17000000,
      debt: 12000000,
      cash: 5000000,
      ar: 4500000,
      inv: 3500000,
      oca: 1000000,
      ap: 3500000,
      otherLiab: 1500000,
      nwc: computeNWC(4500000, 3500000, 1000000, 3500000, 1500000)
    };
  }

  // 2. Compute Forward Projections (1 to N Forecast Years)
  let priorPeriodData = { ...lastHistData };
  const baseYear = parseInt(lastHistPeriod, 10) || 2023;
  const forecastPeriods = [];

  for (let y = 1; y <= forecastYearsCount; y++) {
    const fwdYearStr = String(baseYear + y);
    forecastPeriods.push(fwdYearStr);

    // Apply period override if present, else fallback to scenario assumption
    const overrides = (assumptions.periodOverrides && assumptions.periodOverrides[fwdYearStr]) || {};
    const growthRate = overrides.revenueGrowthRate !== undefined ? overrides.revenueGrowthRate : assumptions.revenueGrowthRate;
    const cogsPct = overrides.cogsPercent !== undefined ? overrides.cogsPercent : assumptions.cogsPercent;
    const opexPct = overrides.opexPercent !== undefined ? overrides.opexPercent : assumptions.opexPercent;
    const deprPct = overrides.depreciationPercentOfPPE !== undefined ? overrides.depreciationPercentOfPPE : assumptions.depreciationPercentOfPPE;
    const taxRate = overrides.taxRate !== undefined ? overrides.taxRate : assumptions.taxRate;
    const capexPct = overrides.capexPercentOfRevenue !== undefined ? overrides.capexPercentOfRevenue : assumptions.capexPercentOfRevenue;
    const arPct = overrides.arPercentOfRevenue !== undefined ? overrides.arPercentOfRevenue : assumptions.arPercentOfRevenue;
    const invPct = overrides.inventoryPercentOfCOGS !== undefined ? overrides.inventoryPercentOfCOGS : assumptions.inventoryPercentOfCOGS;
    const apPct = overrides.apPercentOfCOGS !== undefined ? overrides.apPercentOfCOGS : assumptions.apPercentOfCOGS;
    const interestRate = overrides.interestRate !== undefined ? overrides.interestRate : assumptions.interestRate;
    const debtChange = overrides.debtChange !== undefined ? overrides.debtChange : -(assumptions.annualDebtRepayment || 0);

    // Step A: Calculate Income Statement items
    const isPeriod = calculateIncomeStatementPeriod({
      priorRevenue: priorPeriodData.revenue,
      growthRate,
      cogsPercent: cogsPct,
      opexPercent: opexPct,
      beginningPPE: priorPeriodData.ppe,
      depreciationPercentOfPPE: deprPct,
      beginningDebt: priorPeriodData.debt,
      interestRate,
      taxRate
    });

    // Step B: Determine CapEx = Revenue * capexPct
    const dCapex = new Decimal(isPeriod.revenue).times(new Decimal(capexPct)).toDecimalPlaces(2);
    const capexVal = dCapex.toNumber();

    // Step C: Determine Working Capital for current period
    const currentAR = new Decimal(isPeriod.revenue).times(new Decimal(arPct)).toDecimalPlaces(2);
    const currentInv = new Decimal(isPeriod.cogs).times(new Decimal(invPct)).toDecimalPlaces(2);
    const currentOCA = new Decimal(priorPeriodData.oca);
    const currentAP = new Decimal(isPeriod.cogs).times(new Decimal(apPct)).toDecimalPlaces(2);
    const currentOtherLiab = new Decimal(priorPeriodData.otherLiab);

    const currentNWC = computeNWC(currentAR, currentInv, currentOCA, currentAP, currentOtherLiab);

    // Step D: Calculate Dividends = Net Income * dividendPayoutRatio
    const dNetIncome = new Decimal(isPeriod.netIncome);
    const divRatio = new Decimal(assumptions.dividendPayoutRatio || 0);
    const dividendsVal = dNetIncome.isPositive() ? dNetIncome.times(divRatio).toDecimalPlaces(2).toNumber() : 0;

    // Step E: Compute Cash Flow Statement to derive ending cash
    const cfPeriod = calculateCashFlowPeriod({
      netIncome: isPeriod.netIncome,
      depreciation: isPeriod.depreciationAmortization,
      priorNWC: priorPeriodData.nwc,
      currentNWC: currentNWC,
      capex: capexVal,
      debtChange,
      dividends: dividendsVal,
      beginningCash: priorPeriodData.cash
    });

    // Step F: Compute Balance Sheet using ending cash from CFS
    const bsPeriod = calculateBalanceSheetPeriod({
      revenue: isPeriod.revenue,
      cogs: isPeriod.cogs,
      beginningPPE: priorPeriodData.ppe,
      capex: capexVal,
      depreciation: isPeriod.depreciationAmortization,
      beginningEquity: priorPeriodData.equity,
      netIncome: isPeriod.netIncome,
      dividends: dividendsVal,
      beginningDebt: priorPeriodData.debt,
      debtChange,
      arPercentOfRevenue: arPct,
      inventoryPercentOfCOGS: invPct,
      apPercentOfCOGS: apPct,
      priorOtherCurrentAssets: priorPeriodData.oca,
      priorOtherLiabilities: priorPeriodData.otherLiab,
      endingCash: cfPeriod.endingCash
    });

    // Save period records
    isResults[fwdYearStr] = {
      period: fwdYearStr,
      periodType: 'forecast',
      ...isPeriod
    };

    bsResults[fwdYearStr] = {
      period: fwdYearStr,
      periodType: 'forecast',
      ...bsPeriod
    };

    cfResults[fwdYearStr] = {
      period: fwdYearStr,
      periodType: 'forecast',
      ...cfPeriod
    };

    reconciliation.push({
      period: fwdYearStr,
      periodType: 'forecast',
      totalAssets: bsPeriod.totalAssets,
      totalLiabAndEquity: bsPeriod.totalLiabilitiesAndEquity,
      discrepancy: bsPeriod.discrepancy,
      isBalanced: bsPeriod.isBalanced
    });

    metrics[fwdYearStr] = {
      period: fwdYearStr,
      revenueGrowthRate: growthRate,
      grossMargin: isPeriod.revenue > 0 ? isPeriod.grossProfit / isPeriod.revenue : 0,
      ebitdaMargin: isPeriod.revenue > 0 ? isPeriod.ebitda / isPeriod.revenue : 0,
      netMargin: isPeriod.revenue > 0 ? isPeriod.netIncome / isPeriod.revenue : 0,
      debtToEbitda: isPeriod.ebitda > 0 ? bsPeriod.totalDebt / isPeriod.ebitda : 0,
      roe: bsPeriod.shareholdersEquity > 0 ? isPeriod.netIncome / bsPeriod.shareholdersEquity : 0
    };

    // Roll forward state for next forecast year
    priorPeriodData = {
      revenue: isPeriod.revenue,
      ppe: bsPeriod.ppe,
      equity: bsPeriod.shareholdersEquity,
      debt: bsPeriod.totalDebt,
      cash: bsPeriod.cash,
      ar: bsPeriod.accountsReceivable,
      inv: bsPeriod.inventory,
      oca: bsPeriod.otherCurrentAssets,
      ap: bsPeriod.accountsPayable,
      otherLiab: bsPeriod.otherLiabilities,
      nwc: currentNWC
    };
  }

  const allPeriods = [...sortedHistoricalPeriods, ...forecastPeriods];
  const allBalanced = reconciliation.every(r => r.isBalanced);

  return {
    allPeriods,
    historicalPeriods: sortedHistoricalPeriods,
    forecastPeriods,
    incomeStatement: isResults,
    balanceSheet: bsResults,
    cashFlow: cfResults,
    metrics,
    reconciliation,
    status: allBalanced ? 'valid' : 'reconciliation_failed'
  };
};

module.exports = {
  generateThreeStatementModel
};
