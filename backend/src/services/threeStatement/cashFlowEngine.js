const Decimal = require('decimal.js');

/**
 * Deterministic Cash Flow Statement projection engine for a single period
 */
const calculateCashFlowPeriod = ({
  netIncome,
  depreciation,
  priorNWC,
  currentNWC,
  capex,
  debtChange = 0,
  dividends = 0,
  beginningCash
}) => {
  const dNetInc = new Decimal(netIncome);
  const dDepr = new Decimal(depreciation);
  const dPriorNWC = new Decimal(priorNWC);
  const dCurrNWC = new Decimal(currentNWC);
  const dCapex = new Decimal(capex);
  const dDebtChange = new Decimal(debtChange);
  const dDiv = new Decimal(dividends);
  const dBegCash = new Decimal(beginningCash);

  // 1. Change in Net Working Capital: deltaNWC = Curr NWC - Prior NWC
  // An increase in NWC is a cash drain (subtract); a decrease is a cash source
  const deltaNWC = dCurrNWC.minus(dPriorNWC);

  // 2. Cash Flow from Operations (CFO) = Net Income + D&A - deltaNWC
  const cfo = dNetInc.plus(dDepr).minus(deltaNWC);

  // 3. Cash Flow from Investing (CFI) = -CapEx
  const cfi = dCapex.negated();

  // 4. Cash Flow from Financing (CFF) = Debt Change - Dividends
  const cff = dDebtChange.minus(dDiv);

  // 5. Net Change in Cash = CFO + CFI + CFF
  const netChangeInCash = cfo.plus(cfi).plus(cff);

  // 6. Ending Cash Balance = Beginning Cash + Net Change in Cash
  const endingCash = dBegCash.plus(netChangeInCash);

  return {
    netIncome: dNetInc.toNumber(),
    depreciationAmortization: dDepr.toNumber(),
    changeInWorkingCapital: deltaNWC.toNumber(),
    cashFlowFromOperations: cfo.toNumber(),
    capex: dCapex.toNumber(),
    cashFlowFromInvesting: cfi.toNumber(),
    debtIssuanceOrRepayment: dDebtChange.toNumber(),
    dividendsPaid: dDiv.toNumber(),
    cashFlowFromFinancing: cff.toNumber(),
    netChangeInCash: netChangeInCash.toNumber(),
    beginningCash: dBegCash.toNumber(),
    endingCash: endingCash.toNumber()
  };
};

module.exports = {
  calculateCashFlowPeriod
};
