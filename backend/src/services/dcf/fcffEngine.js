const Decimal = require('decimal.js');

/**
 * Computes Free Cash Flow to Firm (FCFF) for a single forecast period
 * FCFF = EBIT * (1 - Tax Rate) + D&A - CapEx - Delta NWC
 */
const calculateFCFFPeriod = ({
  ebit,
  taxRate,
  depreciationAmortization,
  capex,
  changeInWorkingCapital
}) => {
  const dEbit = new Decimal(ebit);
  const dTaxRate = new Decimal(taxRate);
  const dDA = new Decimal(depreciationAmortization);
  const dCapex = new Decimal(capex);
  const dDeltaNWC = new Decimal(changeInWorkingCapital);

  // NOPAT (Net Operating Profit After Tax) = EBIT * (1 - Tax Rate)
  const nopat = dEbit.times(new Decimal(1).minus(dTaxRate)).toDecimalPlaces(2);

  // FCFF = NOPAT + D&A - CapEx - Delta NWC
  const fcff = nopat
    .plus(dDA)
    .minus(dCapex)
    .minus(dDeltaNWC)
    .toDecimalPlaces(2);

  return {
    ebit: dEbit.toNumber(),
    taxRate: dTaxRate.toNumber(),
    nopat: nopat.toNumber(),
    depreciationAmortization: dDA.toNumber(),
    capex: dCapex.toNumber(),
    changeInWorkingCapital: dDeltaNWC.toNumber(),
    fcff: fcff.toNumber()
  };
};

module.exports = {
  calculateFCFFPeriod
};
