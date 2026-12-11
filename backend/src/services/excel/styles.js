/**
 * ExcelJS Style Guide and Design Tokens for FinModel Pro
 * Strict Forest Green & Sand Beige Institutional Banking Palette
 */

const COLORS = {
  // Forest Green Primary Palette
  FOREST_950: 'FF13251F',
  FOREST_900: 'FF1A332B',
  FOREST_800: 'FF26493E',
  FOREST_700: 'FF315D4F',
  FOREST_600: 'FF3D7362',
  FOREST_50: 'FFF0F5F3',

  // Sand Beige Secondary Palette
  SAND_50: 'FFFBF9F6',
  SAND_100: 'FFF5F2EC',
  SAND_200: 'FFEAE6DD',
  SAND_300: 'FFDBD4C6',
  SAND_400: 'FFC7BCAB',
  SAND_500: 'FFAEA18E',
  SAND_700: 'FF685D4D',
  SAND_900: 'FF29251E',

  // Utility colors
  WHITE: 'FFFFFFFF',
  TEXT_DARK: 'FF1F2937',
  TEXT_MUTED: 'FF6B7280',
  BORDER_LIGHT: 'FFE5E7EB',
  BORDER_SAND: 'FFC7BCAB',
  BORDER_DARK: 'FF13251F',

  // Status colors
  SUCCESS_BG: 'FFDCFCE7',
  SUCCESS_TEXT: 'FF166534',
  WARNING_BG: 'FFFEF3C7',
  WARNING_TEXT: 'FF92400E',
  DANGER_BG: 'FFFEE2E2',
  DANGER_TEXT: 'FF991B1B'
};

const NUMBER_FORMATS = {
  CURRENCY: '$#,##0;($#,##0);"-"',
  CURRENCY_K: '$#,##0,"K";($#,##0,"K");"-"',
  CURRENCY_M: '$#,##0.0,"M";($#,##0.0,"M");"-"',
  PERCENT: '0.0%',
  PERCENT_INT: '0%',
  MULTIPLE: '0.0"x"',
  INTEGER: '#,##0',
  DECIMAL: '0.00',
  DATE: 'yyyy-mm-dd'
};

const STYLES = {
  // Title Header (Sheet top banner)
  titleCell: {
    font: { name: 'Calibri', size: 14, bold: true, color: { argb: COLORS.WHITE } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.FOREST_950 } },
    alignment: { vertical: 'middle', horizontal: 'left', indent: 1 }
  },

  // Table Column Headers
  tableHeaderCell: {
    font: { name: 'Calibri', size: 10, bold: true, color: { argb: COLORS.WHITE } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.FOREST_800 } },
    alignment: { vertical: 'middle', horizontal: 'center' },
    border: {
      top: { style: 'medium', color: { argb: COLORS.FOREST_950 } },
      bottom: { style: 'medium', color: { argb: COLORS.FOREST_950 } },
      left: { style: 'thin', color: { argb: COLORS.FOREST_700 } },
      right: { style: 'thin', color: { argb: COLORS.FOREST_700 } }
    }
  },

  // Section Group Header (e.g. "OPERATING REVENUE", "CURRENT ASSETS")
  sectionHeaderCell: {
    font: { name: 'Calibri', size: 10, bold: true, color: { argb: COLORS.FOREST_950 } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.SAND_200 } },
    alignment: { vertical: 'middle', horizontal: 'left', indent: 1 },
    border: {
      top: { style: 'thin', color: { argb: COLORS.SAND_400 } },
      bottom: { style: 'thin', color: { argb: COLORS.SAND_400 } }
    }
  },

  // Subtotal / Summary Row
  subtotalRow: {
    font: { name: 'Calibri', size: 10, bold: true, color: { argb: COLORS.FOREST_950 } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.SAND_100 } },
    border: {
      top: { style: 'thin', color: { argb: COLORS.SAND_400 } },
      bottom: { style: 'thin', color: { argb: COLORS.SAND_400 } }
    }
  },

  // Grand Total Row (Accounting standard: single top border, double bottom border)
  grandTotalRow: {
    font: { name: 'Calibri', size: 10, bold: true, color: { argb: COLORS.FOREST_950 } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.FOREST_50 } },
    border: {
      top: { style: 'thin', color: { argb: COLORS.FOREST_900 } },
      bottom: { style: 'double', color: { argb: COLORS.FOREST_900 } }
    }
  },

  // Standard Data Row
  dataRowRegular: {
    font: { name: 'Calibri', size: 10, regular: true, color: { argb: COLORS.TEXT_DARK } },
    border: {
      bottom: { style: 'thin', color: { argb: COLORS.BORDER_LIGHT } },
      right: { style: 'thin', color: { argb: COLORS.BORDER_LIGHT } }
    }
  },

  // Highlight Balance Check OK
  balanceCheckOk: {
    font: { name: 'Calibri', size: 10, bold: true, color: { argb: COLORS.SUCCESS_TEXT } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.SUCCESS_BG } },
    alignment: { vertical: 'middle', horizontal: 'center' },
    border: {
      top: { style: 'thin', color: { argb: COLORS.SUCCESS_TEXT } },
      bottom: { style: 'thin', color: { argb: COLORS.SUCCESS_TEXT } }
    }
  },

  // Highlight Balance Check Discrepancy
  balanceCheckError: {
    font: { name: 'Calibri', size: 10, bold: true, color: { argb: COLORS.DANGER_TEXT } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.DANGER_BG } },
    alignment: { vertical: 'middle', horizontal: 'center' },
    border: {
      top: { style: 'thin', color: { argb: COLORS.DANGER_TEXT } },
      bottom: { style: 'thin', color: { argb: COLORS.DANGER_TEXT } }
    }
  }
};

/**
 * Applies professional styling to a range of cells in a worksheet
 */
const applyHeaderStyle = (row, startCol, endCol, customStyle = STYLES.tableHeaderCell) => {
  for (let col = startCol; col <= endCol; col++) {
    const cell = row.getCell(col);
    cell.font = customStyle.font;
    cell.fill = customStyle.fill;
    cell.alignment = customStyle.alignment;
    if (customStyle.border) cell.border = customStyle.border;
  }
};

/**
 * Formats a column's width automatically with safety margins
 */
const autoFitColumns = (worksheet, minWidth = 12) => {
  worksheet.columns.forEach((column) => {
    let maxLen = 0;
    column.eachCell({ includeEmpty: false }, (cell) => {
      const valStr = cell.value ? cell.value.toString() : '';
      if (valStr.length > maxLen) {
        maxLen = valStr.length;
      }
    });
    column.width = Math.max(maxLen + 4, minWidth);
  });
};

module.exports = {
  COLORS,
  NUMBER_FORMATS,
  STYLES,
  applyHeaderStyle,
  autoFitColumns
};
