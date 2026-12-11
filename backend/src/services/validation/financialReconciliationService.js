const Decimal = require('decimal.js');

/**
 * Validates and reconciles normalized financial statements for a period
 * Uses Decimal.js for exact precision without JavaScript floating-point errors.
 */
const validateStatementPeriod = (period, normalizedData) => {
  const issues = [];
  const warnings = [];

  const getVal = (catKey) => {
    const val = normalizedData[catKey] !== undefined ? normalizedData[catKey] : 0;
    try {
      return new Decimal(val);
    } catch {
      return new Decimal(0);
    }
  };

  // --- 1. Income Statement Validation ---
  const revenue = getVal('revenue');
  const cogs = getVal('cogs');
  const grossProfit = getVal('gross_profit');
  const opex = getVal('operating_expenses');
  const ebitda = getVal('ebitda');
  const da = getVal('depreciation_amortization');
  const ebit = getVal('ebit');
  const interest = getVal('interest_expense');
  const taxes = getVal('taxes');
  const netIncome = getVal('net_income');

  // Check Gross Profit calculation if both revenue and cogs are present
  if (!revenue.isZero() && !cogs.isZero()) {
    const expectedGP = revenue.minus(cogs);
    if (!grossProfit.isZero() && !grossProfit.equals(expectedGP)) {
      const diff = grossProfit.minus(expectedGP).toNumber();
      warnings.push(`FY${period} Gross Profit discrepancy: Reported ${grossProfit.toNumber()}, expected (Rev - COGS) ${expectedGP.toNumber()} (Diff: ${diff})`);
    }
  }

  // Check EBITDA & EBIT reconciliation if D&A is provided
  if (!ebitda.isZero() && !da.isZero() && !ebit.isZero()) {
    const expectedEBIT = ebitda.minus(da);
    if (!ebit.equals(expectedEBIT)) {
      const diff = ebit.minus(expectedEBIT).toNumber();
      warnings.push(`FY${period} EBIT / EBITDA reconciliation variance: Reported EBIT ${ebit.toNumber()}, expected (EBITDA - D&A) ${expectedEBIT.toNumber()} (Diff: ${diff})`);
    }
  }

  // --- 2. Balance Sheet Validation (Strict Requirement: Assets = Liabilities + Equity) ---
  const cash = getVal('cash');
  const ar = getVal('accounts_receivable');
  const inventory = getVal('inventory');
  const oca = getVal('other_current_assets');
  const ppe = getVal('ppe');
  const totalAssets = getVal('total_assets');

  const ap = getVal('accounts_payable');
  const stDebt = getVal('short_term_debt');
  const ltDebt = getVal('long_term_debt');
  const otherLiab = getVal('other_liabilities');
  const totalLiab = getVal('total_liabilities');
  const equity = getVal('shareholders_equity');

  // Compute calculated assets
  const calculatedAssets = cash.plus(ar).plus(inventory).plus(oca).plus(ppe);
  const calculatedLiab = ap.plus(stDebt).plus(ltDebt).plus(otherLiab);

  const effectiveAssets = !totalAssets.isZero() ? totalAssets : calculatedAssets;
  const effectiveLiab = !totalLiab.isZero() ? totalLiab : calculatedLiab;
  const totalLiabAndEquity = effectiveLiab.plus(equity);

  let isBalanced = false;
  let balanceDiscrepancy = 0;

  if (!effectiveAssets.isZero() || !totalLiabAndEquity.isZero()) {
    const diff = effectiveAssets.minus(totalLiabAndEquity);
    balanceDiscrepancy = diff.toNumber();

    // Allow negligible tolerance of 0.01 for rounding in historical reports
    if (diff.abs().lessThanOrEqualTo(0.01)) {
      isBalanced = true;
    } else {
      issues.push(`FY${period} Balance Sheet Unbalanced: Total Assets (${effectiveAssets.toNumber()}) ≠ Total Liabilities + Equity (${totalLiabAndEquity.toNumber()}), Discrepancy: ${balanceDiscrepancy}`);
    }
  } else {
    // If balance sheet was not imported for this period, mark as pending
    isBalanced = true;
  }

  return {
    period,
    isBalanced,
    balanceDiscrepancy,
    effectiveAssets: effectiveAssets.toNumber(),
    effectiveLiabAndEquity: totalLiabAndEquity.toNumber(),
    issues,
    warnings,
    status: issues.length === 0 ? 'valid' : 'reconciliation_failed'
  };
};

module.exports = {
  validateStatementPeriod
};
