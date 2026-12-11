const xlsx = require('xlsx');
const fs = require('fs');

/**
 * Normalizes year / period strings: 'FY2021' -> '2021', '2021A' -> '2021', '2021' -> '2021'
 */
const extractYearFromHeader = (header) => {
  if (typeof header !== 'string') return null;
  const match = header.match(/(?:FY)?(20\d\d|19\d\d)/i);
  return match ? match[1] : null;
};

/**
 * Parse numeric cell values, converting ($1,000) or -$1,000 or - or empty to Decimal numbers
 */
const cleanNumericValue = (val) => {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') {
    return isNaN(val) ? 0 : val;
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed === '-' || trimmed === '—' || trimmed === 'N/A' || trimmed === 'na') return 0;

    // Check if wrapped in parentheses e.g. (1,234.50)
    const isNegative = /^\(.*\)$/.test(trimmed) || trimmed.startsWith('-');
    const stripped = trimmed.replace(/[^0-9.]/g, '');
    const num = parseFloat(stripped);
    if (isNaN(num)) return 0;
    return isNegative ? -num : num;
  }
  return 0;
};

/**
 * Parse an Excel/CSV file into structured sheets, headers, line-item rows and detected fiscal periods
 */
const parseFinancialFile = async (filePath) => {
  if (!fs.existsSync(filePath)) {
    throw new Error('Spreadsheet file not found at path');
  }

  const workbook = xlsx.readFile(filePath, {
    cellDates: true,
    cellNF: false,
    cellText: false
  });

  const parsedSheets = [];
  const detectedPeriodsSet = new Set();

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    // Convert to 2D array matrix
    const rawData = xlsx.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

    if (!rawData || rawData.length < 2) continue;

    // Identify header row (find row containing year columns or financial labels)
    let headerRowIndex = 0;
    let periodColumnMap = {}; // colIndex -> year string (e.g. 1 -> '2021', 2 -> '2022')

    for (let r = 0; r < Math.min(rawData.length, 10); r++) {
      const row = rawData[r];
      const detectedInRow = {};
      row.forEach((cell, colIdx) => {
        if (colIdx > 0) {
          const yr = extractYearFromHeader(String(cell));
          if (yr) {
            detectedInRow[colIdx] = yr;
          }
        }
      });

      if (Object.keys(detectedInRow).length >= 1) {
        headerRowIndex = r;
        periodColumnMap = detectedInRow;
        break;
      }
    }

    // Collect all detected periods from this sheet
    Object.values(periodColumnMap).forEach(yr => detectedPeriodsSet.add(yr));

    const headers = rawData[headerRowIndex] ? rawData[headerRowIndex].map(h => String(h || '').trim()) : [];

    // Parse data rows
    const rows = [];
    for (let r = headerRowIndex + 1; r < rawData.length; r++) {
      const row = rawData[r];
      if (!row || row.length === 0) continue;

      const rawLabel = String(row[0] || '').trim();
      if (!rawLabel) continue;

      // Extract period values
      const values = {};
      Object.entries(periodColumnMap).forEach(([colIdx, period]) => {
        values[period] = cleanNumericValue(row[Number(colIdx)]);
      });

      rows.push({
        sourceRowKey: `row_${r}`,
        sourceLabel: rawLabel,
        values
      });
    }

    parsedSheets.push({
      sheetName,
      headers,
      periodColumnMap,
      rows
    });
  }

  const detectedPeriods = Array.from(detectedPeriodsSet).sort();

  return {
    parsedSheets,
    detectedPeriods
  };
};

module.exports = {
  parseFinancialFile,
  extractYearFromHeader,
  cleanNumericValue
};
