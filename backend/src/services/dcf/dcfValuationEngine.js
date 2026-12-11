const Decimal = require('decimal.js');
const { calculateFCFFPeriod } = require('./fcffEngine');
const { calculateWACC } = require('./waccEngine');

/**
 * Deterministic DCF Valuation Engine
 */
const calculateDCFValuation = ({
  threeStatementModel,
  waccInput = 0.0925,
  waccParameters = {},
  terminalGrowthRate = 0.025,
  exitMultiple = 10.0,
  sharesOutstanding = 10000000,
  midYearConvention = true,
  primaryMethod = 'perpetuity' // 'perpetuity' or 'exit_multiple'
}) => {
  const isStatements = threeStatementModel.incomeStatement || {};
  const bsStatements = threeStatementModel.balanceSheet || {};
  const cfStatements = threeStatementModel.cashFlow || {};
  const forecastPeriods = threeStatementModel.forecastPeriods || [];

  if (forecastPeriods.length === 0) {
    throw new Error('Three-statement model has no forecast periods for DCF valuation');
  }

  // 1. Compute or resolve WACC
  let waccDetails;
  let dWACC;
  if (waccParameters && Object.keys(waccParameters).length > 0) {
    waccDetails = calculateWACC(waccParameters);
    dWACC = new Decimal(waccDetails.wacc);
  } else {
    dWACC = new Decimal(waccInput);
    waccDetails = {
      wacc: dWACC.toNumber(),
      riskFreeRate: 0.0425,
      beta: 1.15,
      equityRiskPremium: 0.055,
      costOfEquity: 0.10575,
      costOfDebt: 0.065,
      afterTaxCostOfDebt: 0.05135,
      equityWeight: 0.75,
      debtWeight: 0.25,
      taxRate: 0.21
    };
  }

  const dTermGrowth = new Decimal(terminalGrowthRate);
  const dExitMultiple = new Decimal(exitMultiple);
  const dShares = new Decimal(sharesOutstanding > 0 ? sharesOutstanding : 10000000);

  // Validation: Terminal growth rate must be strictly less than WACC for Gordon Growth
  if (dTermGrowth.greaterThanOrEqualTo(dWACC)) {
    throw new Error(`Terminal growth rate (${dTermGrowth.times(100).toNumber()}%) must be strictly less than WACC (${dWACC.times(100).toNumber()}%) for perpetuity growth valuation`);
  }

  // 2. Project FCFF for each forecast period
  const fcffProjections = [];
  let cumulativePV = new Decimal(0);

  forecastPeriods.forEach((period, idx) => {
    const t = idx + 1; // 1, 2, 3, ... N
    const isData = isStatements[period] || {};
    const cfData = cfStatements[period] || {};

    const ebit = isData.ebit || 0;
    const taxRate = isData.ebt > 0 ? (isData.taxes / isData.ebt) : 0.21;
    const da = isData.depreciationAmortization || 0;
    const capex = cfData.capex || (isData.revenue * 0.08);
    const deltaNWC = cfData.changeInWorkingCapital || 0;

    const fcffItem = calculateFCFFPeriod({
      ebit,
      taxRate,
      depreciationAmortization: da,
      capex,
      changeInWorkingCapital: deltaNWC
    });

    // Discount Factor
    // End-year: (1 + WACC)^(-t)
    // Mid-year: (1 + WACC)^(-(t - 0.5))
    const discountPeriod = midYearConvention ? new Decimal(t).minus(new Decimal(0.5)) : new Decimal(t);
    const discountFactor = new Decimal(1).dividedBy(
      new Decimal(1).plus(dWACC).pow(discountPeriod)
    );

    const dFCFF = new Decimal(fcffItem.fcff);
    const pvFCFF = dFCFF.times(discountFactor).toDecimalPlaces(2);
    cumulativePV = cumulativePV.plus(pvFCFF);

    fcffProjections.push({
      period,
      yearIndex: t,
      revenue: isData.revenue || 0,
      ebitda: isData.ebitda || 0,
      ebit: fcffItem.ebit,
      taxRate: fcffItem.taxRate,
      nopat: fcffItem.nopat,
      depreciationAmortization: fcffItem.depreciationAmortization,
      capex: fcffItem.capex,
      changeInWorkingCapital: fcffItem.changeInWorkingCapital,
      fcff: fcffItem.fcff,
      discountFactor: discountFactor.toDecimalPlaces(6).toNumber(),
      pvFCFF: pvFCFF.toNumber()
    });
  });

  const N = forecastPeriods.length;
  const terminalDiscountFactor = new Decimal(1).dividedBy(new Decimal(1).plus(dWACC).pow(new Decimal(N)));

  const finalFCFF = new Decimal(fcffProjections[fcffProjections.length - 1].fcff);
  const finalEBITDA = new Decimal(fcffProjections[fcffProjections.length - 1].ebitda);

  // 3. Terminal Value Method 1: Perpetuity Growth (Gordon Growth)
  // TV = FCFF_N * (1 + g) / (WACC - g)
  const terminalFCFF = finalFCFF.times(new Decimal(1).plus(dTermGrowth));
  const tvPerpetuity = terminalFCFF.dividedBy(dWACC.minus(dTermGrowth)).toDecimalPlaces(2);
  const pvTVPerpetuity = tvPerpetuity.times(terminalDiscountFactor).toDecimalPlaces(2);
  const evPerpetuity = cumulativePV.plus(pvTVPerpetuity).toDecimalPlaces(2);

  // 4. Terminal Value Method 2: Exit Multiple
  // TV = EBITDA_N * Exit Multiple
  const tvMultiple = finalEBITDA.times(dExitMultiple).toDecimalPlaces(2);
  const pvTVMultiple = tvMultiple.times(terminalDiscountFactor).toDecimalPlaces(2);
  const evMultiple = cumulativePV.plus(pvTVMultiple).toDecimalPlaces(2);

  // 5. Net Debt Bridge (From latest balance sheet)
  const lastHistoricalPeriod = (threeStatementModel.historicalPeriods || []).slice(-1)[0] || forecastPeriods[0];
  const bsBaseline = bsStatements[lastHistoricalPeriod] || bsStatements[forecastPeriods[0]] || {};

  const totalDebtVal = new Decimal(bsBaseline.totalDebt || 0);
  const cashVal = new Decimal(bsBaseline.cash || 0);
  const netDebtVal = totalDebtVal.minus(cashVal);

  // Equity Value & Implied Share Price
  const eqValPerpetuity = evPerpetuity.minus(netDebtVal).toDecimalPlaces(2);
  const sharePricePerpetuity = eqValPerpetuity.dividedBy(dShares).toDecimalPlaces(2);

  const eqValMultiple = evMultiple.minus(netDebtVal).toDecimalPlaces(2);
  const sharePriceMultiple = eqValMultiple.dividedBy(dShares).toDecimalPlaces(2);

  // Primary Output Selection
  const isPrimaryPerp = primaryMethod === 'perpetuity';
  const primaryEnterpriseValue = isPrimaryPerp ? evPerpetuity : evMultiple;
  const primaryEquityValue = isPrimaryPerp ? eqValPerpetuity : eqValMultiple;
  const primarySharePrice = isPrimaryPerp ? sharePricePerpetuity : sharePriceMultiple;
  const primaryTV = isPrimaryPerp ? tvPerpetuity : tvMultiple;
  const primaryPVTV = isPrimaryPerp ? pvTVPerpetuity : pvTVMultiple;

  // 6. 2D Sensitivity Matrices
  // Matrix 1: WACC vs Terminal Growth Rate
  const waccSteps = [-0.01, -0.005, 0, 0.005, 0.01]; // -1.0%, -0.5%, Base, +0.5%, +1.0%
  const growthSteps = [-0.005, -0.0025, 0, 0.0025, 0.005]; // -0.5%, -0.25%, Base, +0.25%, +0.5%
  const multipleSteps = [-2.0, -1.0, 0, 1.0, 2.0];

  const sensitivityWaccVsGrowth = {
    waccValues: waccSteps.map(step => dWACC.plus(new Decimal(step)).toDecimalPlaces(4).toNumber()),
    growthValues: growthSteps.map(step => dTermGrowth.plus(new Decimal(step)).toDecimalPlaces(4).toNumber()),
    enterpriseValueMatrix: [],
    sharePriceMatrix: []
  };

  sensitivityWaccVsGrowth.waccValues.forEach((w) => {
    const evRow = [];
    const spRow = [];
    const curWACC = new Decimal(w);

    sensitivityWaccVsGrowth.growthValues.forEach((g) => {
      const curG = new Decimal(g);
      if (curG.greaterThanOrEqualTo(curWACC)) {
        evRow.push(null);
        spRow.push(null);
      } else {
        // Recompute cumPV at curWACC
        let cumPV_s = new Decimal(0);
        fcffProjections.forEach((item) => {
          const t_s = midYearConvention ? new Decimal(item.yearIndex).minus(0.5) : new Decimal(item.yearIndex);
          const df_s = new Decimal(1).dividedBy(new Decimal(1).plus(curWACC).pow(t_s));
          cumPV_s = cumPV_s.plus(new Decimal(item.fcff).times(df_s));
        });

        const termDF_s = new Decimal(1).dividedBy(new Decimal(1).plus(curWACC).pow(N));
        const tv_s = finalFCFF.times(new Decimal(1).plus(curG)).dividedBy(curWACC.minus(curG));
        const pvTV_s = tv_s.times(termDF_s);
        const ev_s = cumPV_s.plus(pvTV_s);
        const eq_s = ev_s.minus(netDebtVal);
        const sp_s = eq_s.dividedBy(dShares);

        evRow.push(ev_s.toDecimalPlaces(2).toNumber());
        spRow.push(sp_s.toDecimalPlaces(2).toNumber());
      }
    });

    sensitivityWaccVsGrowth.enterpriseValueMatrix.push(evRow);
    sensitivityWaccVsGrowth.sharePriceMatrix.push(spRow);
  });

  // Matrix 2: WACC vs Exit Multiple
  const sensitivityWaccVsMultiple = {
    waccValues: waccSteps.map(step => dWACC.plus(new Decimal(step)).toDecimalPlaces(4).toNumber()),
    multipleValues: multipleSteps.map(step => dExitMultiple.plus(new Decimal(step)).toDecimalPlaces(1).toNumber()),
    enterpriseValueMatrix: [],
    sharePriceMatrix: []
  };

  sensitivityWaccVsMultiple.waccValues.forEach((w) => {
    const evRow = [];
    const spRow = [];
    const curWACC = new Decimal(w);

    sensitivityWaccVsMultiple.multipleValues.forEach((m) => {
      const curM = new Decimal(m);

      let cumPV_s = new Decimal(0);
      fcffProjections.forEach((item) => {
        const t_s = midYearConvention ? new Decimal(item.yearIndex).minus(0.5) : new Decimal(item.yearIndex);
        const df_s = new Decimal(1).dividedBy(new Decimal(1).plus(curWACC).pow(t_s));
        cumPV_s = cumPV_s.plus(new Decimal(item.fcff).times(df_s));
      });

      const termDF_s = new Decimal(1).dividedBy(new Decimal(1).plus(curWACC).pow(N));
      const tv_s = finalEBITDA.times(curM);
      const pvTV_s = tv_s.times(termDF_s);
      const ev_s = cumPV_s.plus(pvTV_s);
      const eq_s = ev_s.minus(netDebtVal);
      const sp_s = eq_s.dividedBy(dShares);

      evRow.push(ev_s.toDecimalPlaces(2).toNumber());
      spRow.push(sp_s.toDecimalPlaces(2).toNumber());
    });

    sensitivityWaccVsMultiple.enterpriseValueMatrix.push(evRow);
    sensitivityWaccVsMultiple.sharePriceMatrix.push(spRow);
  });

  return {
    valuationSummary: {
      primaryMethod,
      midYearConvention,
      impliedSharePrice: primarySharePrice.toNumber(),
      enterpriseValue: primaryEnterpriseValue.toNumber(),
      equityValue: primaryEquityValue.toNumber(),
      cumulativePVOfCashFlows: cumulativePV.toDecimalPlaces(2).toNumber(),
      pvOfTerminalValue: primaryPVTV.toNumber(),
      terminalValue: primaryTV.toNumber(),
      pvCashFlowsPercentOfEV: primaryEnterpriseValue.isZero() ? 0 : cumulativePV.dividedBy(primaryEnterpriseValue).toDecimalPlaces(4).toNumber(),
      pvTerminalValuePercentOfEV: primaryEnterpriseValue.isZero() ? 0 : primaryPVTV.dividedBy(primaryEnterpriseValue).toDecimalPlaces(4).toNumber()
    },
    valuationBridge: {
      enterpriseValue: primaryEnterpriseValue.toNumber(),
      lessTotalDebt: totalDebtVal.toNumber(),
      plusCash: cashVal.toNumber(),
      netDebt: netDebtVal.toNumber(),
      equityValue: primaryEquityValue.toNumber(),
      sharesOutstanding: dShares.toNumber(),
      impliedSharePrice: primarySharePrice.toNumber()
    },
    methodsComparison: {
      perpetuityGrowth: {
        terminalGrowthRate: dTermGrowth.toNumber(),
        terminalValue: tvPerpetuity.toNumber(),
        pvOfTerminalValue: pvTVPerpetuity.toNumber(),
        enterpriseValue: evPerpetuity.toNumber(),
        equityValue: eqValPerpetuity.toNumber(),
        impliedSharePrice: sharePricePerpetuity.toNumber()
      },
      exitMultiple: {
        exitMultiple: dExitMultiple.toNumber(),
        terminalEBITDA: finalEBITDA.toNumber(),
        terminalValue: tvMultiple.toNumber(),
        pvOfTerminalValue: pvTVMultiple.toNumber(),
        enterpriseValue: evMultiple.toNumber(),
        equityValue: eqValMultiple.toNumber(),
        impliedSharePrice: sharePriceMultiple.toNumber()
      }
    },
    fcffProjections,
    waccDetails,
    assumptions: {
      wacc: dWACC.toNumber(),
      terminalGrowthRate: dTermGrowth.toNumber(),
      exitMultiple: dExitMultiple.toNumber(),
      sharesOutstanding: dShares.toNumber(),
      midYearConvention,
      primaryMethod
    },
    sensitivity: {
      waccVsGrowth: sensitivityWaccVsGrowth,
      waccVsMultiple: sensitivityWaccVsMultiple
    }
  };
};

module.exports = {
  calculateDCFValuation
};
