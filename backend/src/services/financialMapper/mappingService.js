const { FINANCIAL_CATEGORIES, STATEMENT_TYPES } = require('../../constants/financialCategories');

/**
 * Infer statement type from sheet name if possible
 */
const inferStatementTypeFromSheetName = (sheetName) => {
  const lower = (sheetName || '').toLowerCase();
  if (lower.includes('income') || lower.includes('p&l') || lower.includes('profit') || lower.includes('loss') || lower.includes('statement of operations')) {
    return STATEMENT_TYPES.INCOME_STATEMENT;
  }
  if (lower.includes('balance') || lower.includes('b/s') || lower.includes('financial position')) {
    return STATEMENT_TYPES.BALANCE_SHEET;
  }
  if (lower.includes('cash') || lower.includes('cfs') || lower.includes('cash flow')) {
    return STATEMENT_TYPES.CASH_FLOW;
  }
  return null;
};

/**
 * Clean and normalize a string label for fuzzy alias matching
 */
const cleanLabel = (str) => {
  return (str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Automatically match a raw row label to a standard financial category
 */
const matchCategory = (sourceLabel, inferredStatementType = null) => {
  const cleaned = cleanLabel(sourceLabel);
  if (!cleaned) {
    return { targetCategory: null, statementType: null, confidence: 'unmapped' };
  }

  let bestMatch = null;
  let highestScore = 0;

  for (const cat of Object.values(FINANCIAL_CATEGORIES)) {
    // If statement type was inferred, prioritize categories of that statement
    const statementBonus = inferredStatementType && cat.statementType === inferredStatementType ? 10 : 0;

    for (const alias of cat.aliases) {
      const cleanedAlias = cleanLabel(alias);

      // Exact match
      if (cleaned === cleanedAlias) {
        return {
          targetCategory: cat.key,
          statementType: cat.statementType,
          confidence: 'high'
        };
      }

      // Starts with or ends with
      if (cleaned.startsWith(cleanedAlias) || cleaned.endsWith(cleanedAlias)) {
        const score = 80 + statementBonus;
        if (score > highestScore) {
          highestScore = score;
          bestMatch = {
            targetCategory: cat.key,
            statementType: cat.statementType,
            confidence: 'high'
          };
        }
      } else if (cleaned.includes(cleanedAlias) || cleanedAlias.includes(cleaned)) {
        const score = 50 + statementBonus;
        if (score > highestScore) {
          highestScore = score;
          bestMatch = {
            targetCategory: cat.key,
            statementType: cat.statementType,
            confidence: 'medium'
          };
        }
      }
    }
  }

  if (bestMatch && highestScore >= 50) {
    return bestMatch;
  }

  return {
    targetCategory: null,
    statementType: inferredStatementType || null,
    confidence: 'unmapped'
  };
};

/**
 * Propose mappings for an array of parsed sheet rows
 */
const generateProposedMappings = (parsedSheets) => {
  const proposedMappings = [];
  const mappedCategoriesSeen = new Set();

  parsedSheets.forEach((sheet) => {
    const sheetStatementType = inferStatementTypeFromSheetName(sheet.sheetName);

    sheet.rows.forEach((row) => {
      const match = matchCategory(row.sourceLabel, sheetStatementType);

      // If category already mapped with higher confidence, mark as low or unmapped to prevent duplicate overwriting
      let confidence = match.confidence;
      if (match.targetCategory && mappedCategoriesSeen.has(match.targetCategory)) {
        confidence = 'low';
      } else if (match.targetCategory && confidence === 'high') {
        mappedCategoriesSeen.add(match.targetCategory);
      }

      proposedMappings.push({
        sourceRowKey: row.sourceRowKey,
        sourceLabel: row.sourceLabel,
        targetCategory: match.targetCategory,
        statementType: match.statementType,
        confidence,
        confirmed: confidence === 'high' // Pre-confirm only high confidence matches
      });
    });
  });

  return proposedMappings;
};

module.exports = {
  inferStatementTypeFromSheetName,
  matchCategory,
  generateProposedMappings
};
