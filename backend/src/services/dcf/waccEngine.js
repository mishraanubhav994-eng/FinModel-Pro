const Decimal = require('decimal.js');

/**
 * Computes Weighted Average Cost of Capital (WACC) and its component cost of capital
 */
const calculateWACC = ({
  riskFreeRate = 0.0425,
  beta = 1.15,
  equityRiskPremium = 0.055,
  costOfDebt = 0.065,
  taxRate = 0.21,
  equityWeight = 0.75,
  debtWeight = 0.25
}) => {
  const dRf = new Decimal(riskFreeRate);
  const dBeta = new Decimal(beta);
  const dERP = new Decimal(equityRiskPremium);
  const dKd = new Decimal(costOfDebt);
  const dTax = new Decimal(taxRate);

  // Normalize capital weights if they don't sum to exactly 1
  const rawEWeight = new Decimal(equityWeight);
  const rawDWeight = new Decimal(debtWeight);
  const totalWeight = rawEWeight.plus(rawDWeight);
  const dEWeight = totalWeight.isZero() ? new Decimal(0.75) : rawEWeight.dividedBy(totalWeight);
  const dDWeight = totalWeight.isZero() ? new Decimal(0.25) : rawDWeight.dividedBy(totalWeight);

  // Cost of Equity (CAPM) = Rf + Beta * ERP
  const costOfEquity = dRf.plus(dBeta.times(dERP)).toDecimalPlaces(6);

  // After-Tax Cost of Debt = Kd * (1 - Tax Rate)
  const afterTaxCostOfDebt = dKd.times(new Decimal(1).minus(dTax)).toDecimalPlaces(6);

  // WACC = (Equity Weight * Cost of Equity) + (Debt Weight * After-Tax Cost of Debt)
  const wacc = dEWeight.times(costOfEquity).plus(dDWeight.times(afterTaxCostOfDebt)).toDecimalPlaces(6);

  return {
    riskFreeRate: dRf.toNumber(),
    beta: dBeta.toNumber(),
    equityRiskPremium: dERP.toNumber(),
    costOfEquity: costOfEquity.toNumber(),
    costOfDebt: dKd.toNumber(),
    afterTaxCostOfDebt: afterTaxCostOfDebt.toNumber(),
    equityWeight: dEWeight.toNumber(),
    debtWeight: dDWeight.toNumber(),
    taxRate: dTax.toNumber(),
    wacc: wacc.toNumber()
  };
};

module.exports = {
  calculateWACC
};
