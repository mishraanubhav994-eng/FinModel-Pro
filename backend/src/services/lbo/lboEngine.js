const Decimal = require('decimal.js');

/**
 * Investment Banking Leveraged Buyout (LBO) Engine
 * Deterministic cash sweep, debt paydown schedule, MoIC, IRR,
 * and 2D Entry vs Exit Multiple sensitivity matrix.
 * Powered by Decimal.js for arbitrary-scale mathematical accuracy.
 */

const calculateLBOModel = ({
  entryEbitda = 10000000,
  entryMultiple = 10.0,
  seniorDebtMultiple = 4.0,
  subDebtMultiple = 1.5,
  seniorDebtInterestRate = 0.065,
  subDebtInterestRate = 0.095,
  annualSeniorAmortizationRate = 0.05, // 5% per annum mandatory
  revenueGrowthRate = 0.10,
  ebitdaMargin = 0.24,
  capexPercentOfRevenue = 0.06,
  taxRate = 0.21,
  holdingPeriodYears = 5,
  exitMultiple = 10.0,
  cashSweepPercent = 0.80, // 80% of excess cash used to pay down senior debt
  minimumCashBalance = 1000000
}) => {
  // 1. Transaction Value & Sources & Uses
  const dEntryEbitda = new Decimal(entryEbitda);
  const dEntryMult = new Decimal(entryMultiple);
  const enterpriseValue = dEntryEbitda.times(dEntryMult);

  const seniorDebt = dEntryEbitda.times(seniorDebtMultiple);
  const subDebt = dEntryEbitda.times(subDebtMultiple);
  const totalDebt = seniorDebt.plus(subDebt);

  const financingFees = totalDebt.times(0.02); // 2% financing fees
  const transactionFees = enterpriseValue.times(0.015); // 1.5% advisory/legal
  const totalUses = enterpriseValue.plus(financingFees).plus(transactionFees);
  const sponsorEquity = totalUses.minus(totalDebt);

  // 2. Operational Projection & Debt Paydown Schedule (Years 1 to holdingPeriodYears)
  let currentRevenue = enterpriseValue.dividedBy(1.8); // Initial estimated revenue based on 1.8x EV/Sales
  if (currentRevenue.isZero()) currentRevenue = dEntryEbitda.dividedBy(ebitdaMargin);

  let currentSeniorDebt = seniorDebt;
  let currentSubDebt = subDebt;
  let cashBalance = new Decimal(minimumCashBalance);

  const schedule = [];
  let currentEbitda = dEntryEbitda;

  for (let year = 1; year <= holdingPeriodYears; year++) {
    currentRevenue = currentRevenue.times(new Decimal(1).plus(revenueGrowthRate));
    currentEbitda = currentRevenue.times(ebitdaMargin);

    const capex = currentRevenue.times(capexPercentOfRevenue);
    const seniorInterest = currentSeniorDebt.times(seniorDebtInterestRate);
    const subInterest = currentSubDebt.times(subDebtInterestRate);
    const totalInterest = seniorInterest.plus(subInterest);

    // EBT & Taxes
    const ebt = Decimal.max(0, currentEbitda.minus(capex).minus(totalInterest));
    const taxes = ebt.times(taxRate);

    // Free Cash Flow available for Debt Service (CFADS)
    const cfads = currentEbitda.minus(capex).minus(totalInterest).minus(taxes);

    // Mandatory senior debt amortization
    const mandatoryAmortization = Decimal.min(
      seniorDebt.times(annualSeniorAmortizationRate),
      currentSeniorDebt
    );

    // Cash available after mandatory debt service
    const cashAfterMandatory = Decimal.max(0, cfads.minus(mandatoryAmortization));

    // Optional Cash Sweep
    const optionalPrepayment = Decimal.min(
      cashAfterMandatory.times(cashSweepPercent),
      currentSeniorDebt.minus(mandatoryAmortization)
    );

    const totalSeniorPrincipalPaid = mandatoryAmortization.plus(optionalPrepayment);
    currentSeniorDebt = Decimal.max(0, currentSeniorDebt.minus(totalSeniorPrincipalPaid));

    // Ending Cash
    const netCashGeneration = cashAfterMandatory.minus(optionalPrepayment);
    cashBalance = cashBalance.plus(netCashGeneration);

    schedule.push({
      year,
      revenue: currentRevenue.toDecimalPlaces(0).toNumber(),
      ebitda: currentEbitda.toDecimalPlaces(0).toNumber(),
      capex: capex.toDecimalPlaces(0).toNumber(),
      seniorInterest: seniorInterest.toDecimalPlaces(0).toNumber(),
      subInterest: subInterest.toDecimalPlaces(0).toNumber(),
      totalInterest: totalInterest.toDecimalPlaces(0).toNumber(),
      taxes: taxes.toDecimalPlaces(0).toNumber(),
      cfads: cfads.toDecimalPlaces(0).toNumber(),
      mandatoryAmortization: mandatoryAmortization.toDecimalPlaces(0).toNumber(),
      optionalPrepayment: optionalPrepayment.toDecimalPlaces(0).toNumber(),
      totalPrincipalPaid: totalSeniorPrincipalPaid.toDecimalPlaces(0).toNumber(),
      endingSeniorDebt: currentSeniorDebt.toDecimalPlaces(0).toNumber(),
      endingSubDebt: currentSubDebt.toDecimalPlaces(0).toNumber(),
      totalEndingDebt: currentSeniorDebt.plus(currentSubDebt).toDecimalPlaces(0).toNumber(),
      endingCash: cashBalance.toDecimalPlaces(0).toNumber()
    });
  }

  // 3. Exit Valuation & Returns
  const finalYear = schedule[schedule.length - 1];
  const dExitEbitda = new Decimal(finalYear.ebitda);
  const dExitMult = new Decimal(exitMultiple);
  const exitEnterpriseValue = dExitEbitda.times(dExitMult);

  const endingDebt = currentSeniorDebt.plus(currentSubDebt);
  const endingCash = cashBalance;
  const endingNetDebt = endingDebt.minus(endingCash);
  const endingEquityValue = Decimal.max(0, exitEnterpriseValue.minus(endingNetDebt));

  // MoIC (Multiple on Invested Capital)
  const moic = sponsorEquity.isPositive() && !sponsorEquity.isZero()
    ? endingEquityValue.dividedBy(sponsorEquity).toNumber()
    : 0;

  // IRR (Internal Rate of Return) = (MoIC)^(1/N) - 1
  let irr = 0;
  if (moic > 0 && holdingPeriodYears > 0) {
    irr = Math.pow(moic, 1 / holdingPeriodYears) - 1;
  }

  // 4. Two-Dimensional Sensitivity Matrix: Entry Multiple vs. Exit Multiple
  const entrySteps = [
    Decimal.max(6, dEntryMult.minus(2)).toNumber(),
    Decimal.max(7, dEntryMult.minus(1)).toNumber(),
    dEntryMult.toNumber(),
    dEntryMult.plus(1).toNumber(),
    dEntryMult.plus(2).toNumber()
  ];

  const exitSteps = [
    Decimal.max(6, dExitMult.minus(2)).toNumber(),
    Decimal.max(7, dExitMult.minus(1)).toNumber(),
    dExitMult.toNumber(),
    dExitMult.plus(1).toNumber(),
    dExitMult.plus(2).toNumber()
  ];

  const irrMatrix = [];
  const moicMatrix = [];

  entrySteps.forEach((enM) => {
    const irrRow = [];
    const moicRow = [];
    const stepEV = dEntryEbitda.times(enM);
    const stepSenior = dEntryEbitda.times(seniorDebtMultiple);
    const stepSub = dEntryEbitda.times(subDebtMultiple);
    const stepDebt = stepSenior.plus(stepSub);
    const stepUses = stepEV.plus(stepDebt.times(0.02)).plus(stepEV.times(0.015));
    const stepInitialEquity = stepUses.minus(stepDebt);

    exitSteps.forEach((exM) => {
      const stepExitEV = dExitEbitda.times(exM);
      const stepEndingEquity = Decimal.max(0, stepExitEV.minus(endingNetDebt));
      const stepMoic = stepInitialEquity.isPositive() && !stepInitialEquity.isZero()
        ? stepEndingEquity.dividedBy(stepInitialEquity).toNumber()
        : 0;
      const stepIrr = stepMoic > 0 ? Math.pow(stepMoic, 1 / holdingPeriodYears) - 1 : 0;

      irrRow.push(parseFloat((stepIrr * 100).toFixed(1)));
      moicRow.push(parseFloat(stepMoic.toFixed(2)));
    });
    irrMatrix.push(irrRow);
    moicRow.push(moicRow);
  });

  return {
    transactionSummary: {
      entryEbitda: dEntryEbitda.toNumber(),
      entryMultiple: dEntryMult.toNumber(),
      enterpriseValue: enterpriseValue.toDecimalPlaces(0).toNumber(),
      transactionFees: transactionFees.toDecimalPlaces(0).toNumber(),
      financingFees: financingFees.toDecimalPlaces(0).toNumber(),
      totalUses: totalUses.toDecimalPlaces(0).toNumber(),
      seniorDebt: seniorDebt.toDecimalPlaces(0).toNumber(),
      subordinatedDebt: subDebt.toDecimalPlaces(0).toNumber(),
      totalDebt: totalDebt.toDecimalPlaces(0).toNumber(),
      sponsorEquity: sponsorEquity.toDecimalPlaces(0).toNumber(),
      seniorDebtLeverage: seniorDebtMultiple,
      totalLeverage: seniorDebtMultiple + subDebtMultiple,
      equityContributionPercent: parseFloat(sponsorEquity.dividedBy(totalUses).times(100).toFixed(1))
    },
    debtSchedule: schedule,
    returnsSummary: {
      exitYear: holdingPeriodYears,
      exitEbitda: dExitEbitda.toDecimalPlaces(0).toNumber(),
      exitMultiple: dExitMult.toNumber(),
      exitEnterpriseValue: exitEnterpriseValue.toDecimalPlaces(0).toNumber(),
      endingSeniorDebt: currentSeniorDebt.toDecimalPlaces(0).toNumber(),
      endingSubDebt: currentSubDebt.toDecimalPlaces(0).toNumber(),
      totalEndingDebt: endingDebt.toDecimalPlaces(0).toNumber(),
      endingCash: endingCash.toDecimalPlaces(0).toNumber(),
      endingNetDebt: endingNetDebt.toDecimalPlaces(0).toNumber(),
      endingEquityValue: endingEquityValue.toDecimalPlaces(0).toNumber(),
      initialSponsorEquity: sponsorEquity.toDecimalPlaces(0).toNumber(),
      debtPaidDown: totalDebt.minus(endingDebt).toDecimalPlaces(0).toNumber(),
      moic: parseFloat(moic.toFixed(2)),
      irr: parseFloat((irr * 100).toFixed(1))
    },
    sensitivity: {
      entrySteps,
      exitSteps,
      irrMatrix,
      moicMatrix
    }
  };
};

module.exports = {
  calculateLBOModel
};
