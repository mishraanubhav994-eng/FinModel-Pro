/**
 * Standard Financial Categories for Institutional Modeling (GAAP / IFRS)
 */

const STATEMENT_TYPES = {
  INCOME_STATEMENT: 'income_statement',
  BALANCE_SHEET: 'balance_sheet',
  CASH_FLOW: 'cash_flow'
};

const FINANCIAL_CATEGORIES = {
  // --- Income Statement ---
  revenue: {
    key: 'revenue',
    label: 'Revenue / Net Sales',
    statementType: STATEMENT_TYPES.INCOME_STATEMENT,
    isStandard: true,
    aliases: ['revenue', 'revenues', 'sales', 'net sales', 'total revenue', 'turnover', 'operating revenue', 'gross revenue']
  },
  cogs: {
    key: 'cogs',
    label: 'Cost of Goods Sold (COGS)',
    statementType: STATEMENT_TYPES.INCOME_STATEMENT,
    isStandard: true,
    aliases: ['cost of goods sold', 'cogs', 'cost of sales', 'cost of revenue', 'direct costs', 'production costs']
  },
  gross_profit: {
    key: 'gross_profit',
    label: 'Gross Profit',
    statementType: STATEMENT_TYPES.INCOME_STATEMENT,
    isStandard: true,
    isCalculated: true,
    aliases: ['gross profit', 'gross margin', 'gross income']
  },
  operating_expenses: {
    key: 'operating_expenses',
    label: 'Operating Expenses (OpEx)',
    statementType: STATEMENT_TYPES.INCOME_STATEMENT,
    isStandard: true,
    aliases: ['operating expenses', 'opex', 'sg&a', 'selling general and administrative', 'total operating expenses', 'administrative expenses']
  },
  ebitda: {
    key: 'ebitda',
    label: 'EBITDA',
    statementType: STATEMENT_TYPES.INCOME_STATEMENT,
    isStandard: true,
    aliases: ['ebitda', 'operating profit before depreciation', 'operating income before d&a']
  },
  depreciation_amortization: {
    key: 'depreciation_amortization',
    label: 'Depreciation & Amortization (D&A)',
    statementType: STATEMENT_TYPES.INCOME_STATEMENT,
    isStandard: true,
    aliases: ['depreciation and amortization', 'd&a', 'depreciation', 'amortization', 'depreciation & amortization']
  },
  ebit: {
    key: 'ebit',
    label: 'EBIT / Operating Income',
    statementType: STATEMENT_TYPES.INCOME_STATEMENT,
    isStandard: true,
    aliases: ['ebit', 'operating income', 'operating profit', 'profit before interest and taxes']
  },
  interest_expense: {
    key: 'interest_expense',
    label: 'Interest Expense',
    statementType: STATEMENT_TYPES.INCOME_STATEMENT,
    isStandard: true,
    aliases: ['interest expense', 'finance costs', 'net interest expense', 'interest and finance charges']
  },
  taxes: {
    key: 'taxes',
    label: 'Income Taxes',
    statementType: STATEMENT_TYPES.INCOME_STATEMENT,
    isStandard: true,
    aliases: ['taxes', 'income tax', 'tax expense', 'provision for income taxes', 'income tax expense']
  },
  net_income: {
    key: 'net_income',
    label: 'Net Income / Net Profit',
    statementType: STATEMENT_TYPES.INCOME_STATEMENT,
    isStandard: true,
    aliases: ['net income', 'net profit', 'profit after tax', 'net earnings', 'bottom line']
  },

  // --- Balance Sheet: Assets ---
  cash: {
    key: 'cash',
    label: 'Cash & Cash Equivalents',
    statementType: STATEMENT_TYPES.BALANCE_SHEET,
    isStandard: true,
    aliases: ['cash and cash equivalents', 'cash & cash equivalents', 'cash', 'cash and bank', 'liquid funds']
  },
  accounts_receivable: {
    key: 'accounts_receivable',
    label: 'Accounts Receivable',
    statementType: STATEMENT_TYPES.BALANCE_SHEET,
    isStandard: true,
    aliases: ['accounts receivable', 'trade receivables', 'receivables', 'debtors', 'trade debtors']
  },
  inventory: {
    key: 'inventory',
    label: 'Inventory',
    statementType: STATEMENT_TYPES.BALANCE_SHEET,
    isStandard: true,
    aliases: ['inventory', 'inventories', 'stock', 'raw materials', 'finished goods']
  },
  other_current_assets: {
    key: 'other_current_assets',
    label: 'Other Current Assets',
    statementType: STATEMENT_TYPES.BALANCE_SHEET,
    isStandard: true,
    aliases: ['other current assets', 'prepaid expenses', 'short term prepayments', 'current assets other']
  },
  ppe: {
    key: 'ppe',
    label: 'Property, Plant & Equipment (PP&E)',
    statementType: STATEMENT_TYPES.BALANCE_SHEET,
    isStandard: true,
    aliases: ['property, plant and equipment', 'property plant and equipment', 'pp&e', 'fixed assets', 'tangible assets', 'net ppe']
  },
  total_assets: {
    key: 'total_assets',
    label: 'Total Assets',
    statementType: STATEMENT_TYPES.BALANCE_SHEET,
    isStandard: true,
    isCalculated: true,
    aliases: ['total assets', 'assets total']
  },

  // --- Balance Sheet: Liabilities & Equity ---
  accounts_payable: {
    key: 'accounts_payable',
    label: 'Accounts Payable',
    statementType: STATEMENT_TYPES.BALANCE_SHEET,
    isStandard: true,
    aliases: ['accounts payable', 'trade payables', 'payables', 'creditors', 'trade creditors']
  },
  short_term_debt: {
    key: 'short_term_debt',
    label: 'Short-Term Debt',
    statementType: STATEMENT_TYPES.BALANCE_SHEET,
    isStandard: true,
    aliases: ['short-term debt', 'short term debt', 'current portion of long-term debt', 'current debt', 'short term borrowings']
  },
  long_term_debt: {
    key: 'long_term_debt',
    label: 'Long-Term Debt',
    statementType: STATEMENT_TYPES.BALANCE_SHEET,
    isStandard: true,
    aliases: ['long-term debt', 'long term debt', 'non-current debt', 'senior notes', 'borrowings', 'bank debt']
  },
  other_liabilities: {
    key: 'other_liabilities',
    label: 'Other Liabilities',
    statementType: STATEMENT_TYPES.BALANCE_SHEET,
    isStandard: true,
    aliases: ['other liabilities', 'accrued liabilities', 'other current liabilities', 'deferred tax liabilities']
  },
  total_liabilities: {
    key: 'total_liabilities',
    label: 'Total Liabilities',
    statementType: STATEMENT_TYPES.BALANCE_SHEET,
    isStandard: true,
    isCalculated: true,
    aliases: ['total liabilities', 'liabilities total']
  },
  shareholders_equity: {
    key: 'shareholders_equity',
    label: "Shareholders' Equity",
    statementType: STATEMENT_TYPES.BALANCE_SHEET,
    isStandard: true,
    aliases: ["shareholders' equity", 'shareholders equity', 'total equity', 'stockholders equity', "common equity", 'equity']
  },

  // --- Cash Flow Statement ---
  capex: {
    key: 'capex',
    label: 'Capital Expenditure (CapEx)',
    statementType: STATEMENT_TYPES.CASH_FLOW,
    isStandard: true,
    aliases: ['capital expenditure', 'capex', 'additions to ppe', 'purchase of ppe', 'investing capex', 'capital additions']
  },
  working_capital_change: {
    key: 'working_capital_change',
    label: 'Change in Working Capital (ΔNWC)',
    statementType: STATEMENT_TYPES.CASH_FLOW,
    isStandard: true,
    aliases: ['change in working capital', 'changes in working capital', 'working capital change', 'delta nwc', 'operating working capital']
  },
  cash_flow_operations: {
    key: 'cash_flow_operations',
    label: 'Cash Flow from Operations (CFO)',
    statementType: STATEMENT_TYPES.CASH_FLOW,
    isStandard: true,
    aliases: ['cash flow from operations', 'operating cash flow', 'cfo', 'cash from operating activities', 'net cash from operations']
  },
  cash_flow_investing: {
    key: 'cash_flow_investing',
    label: 'Cash Flow from Investing (CFI)',
    statementType: STATEMENT_TYPES.CASH_FLOW,
    isStandard: true,
    aliases: ['cash flow from investing', 'investing cash flow', 'cfi', 'cash from investing activities', 'net cash used in investing']
  },
  cash_flow_financing: {
    key: 'cash_flow_financing',
    label: 'Cash Flow from Financing (CFF)',
    statementType: STATEMENT_TYPES.CASH_FLOW,
    isStandard: true,
    aliases: ['cash flow from financing', 'financing cash flow', 'cff', 'cash from financing activities', 'net cash from financing']
  },
  net_change_cash: {
    key: 'net_change_cash',
    label: 'Net Change in Cash',
    statementType: STATEMENT_TYPES.CASH_FLOW,
    isStandard: true,
    aliases: ['net change in cash', 'net increase in cash', 'change in cash and cash equivalents', 'net cash flow']
  }
};

module.exports = {
  STATEMENT_TYPES,
  FINANCIAL_CATEGORIES
};
