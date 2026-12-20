export interface CoaSegmentOption {
  code: string;
  name: string;
  role: string;
  category?: 'balance-sheet' | 'profit-loss' | 'unassigned' | 'operational';
}

export interface CoaState {
  company: string;
  costCenter: string;
  account: string;
  dynamicInsertion: boolean;
  assembly: number; // 0 to 100
}

export interface CoaEvaluation {
  combination: string;
  companyOption: CoaSegmentOption;
  costCenterOption: CoaSegmentOption;
  accountOption: CoaSegmentOption;
  accountType: 'Asset' | 'Liability' | 'Revenue' | 'Expense';
  statement: 'Balance Sheet' | 'Income Statement';
  cvrPassed: boolean;
  cvrRuleName: string | null;
  cvrMessage: string;
  predefinedExists: boolean;
  canCreateOrUse: boolean;
  statusTone: 'ok' | 'blocked';
  statusHeadline: string;
  statusDetail: string;
}

export const COA_COMPANIES: CoaSegmentOption[] = [
  { code: '01', name: 'Cedar India', role: 'Primary Balancing Segment (Legal Entity)' },
  { code: '02', name: 'Cedar Exports', role: 'Primary Balancing Segment (Export Entity)' },
  { code: '03', name: 'Cedar Holdings', role: 'Primary Balancing Segment (Holding Company)' }
];

export const COA_COST_CENTERS: CoaSegmentOption[] = [
  { code: '000', name: 'Unassigned (BS)', role: 'Default for balance sheet accounts', category: 'unassigned' },
  { code: '210', name: 'Manufacturing', role: 'Factory operations cost center', category: 'operational' },
  { code: '320', name: 'Corporate IT', role: 'Shared IT services cost center', category: 'operational' }
];

export const COA_ACCOUNTS: CoaSegmentOption[] = [
  { code: '1110', name: 'Cash Operating', role: 'Natural Account (Asset)', category: 'balance-sheet' },
  { code: '2110', name: 'AP Liability', role: 'Natural Account (Liability)', category: 'balance-sheet' },
  { code: '4100', name: 'Product Revenue', role: 'Natural Account (Revenue)', category: 'profit-loss' },
  { code: '6100', name: 'Office Supplies', role: 'Natural Account (Expense)', category: 'profit-loss' }
];

const PREDEFINED_COMBINATIONS = new Set<string>([
  '01.000.1110',
  '01.000.2110',
  '01.210.6100',
  '01.320.6100',
  '01.210.4100',
  '02.000.1110',
  '02.210.4100'
]);

const ACCOUNT_TYPES: Record<string, CoaEvaluation['accountType']> = {
  '1110': 'Asset',
  '2110': 'Liability',
  '4100': 'Revenue',
  '6100': 'Expense'
};

export const DEFAULT_COA_STATE: CoaState = {
  company: '01',
  costCenter: '210',
  account: '6100',
  dynamicInsertion: true,
  assembly: 75
};

export function evaluateCoaCombination(state: CoaState): CoaEvaluation {
  const companyOption = COA_COMPANIES.find(c => c.code === state.company) ?? COA_COMPANIES[0];
  const costCenterOption = COA_COST_CENTERS.find(c => c.code === state.costCenter) ?? COA_COST_CENTERS[0];
  const accountOption = COA_ACCOUNTS.find(a => a.code === state.account) ?? COA_ACCOUNTS[0];

  const combination = `${companyOption.code}.${costCenterOption.code}.${accountOption.code}`;
  const accountType = ACCOUNT_TYPES[accountOption.code] ?? 'Expense';
  const isBalanceSheet = accountOption.category === 'balance-sheet';
  const statement: CoaEvaluation['statement'] = isBalanceSheet ? 'Balance Sheet' : 'Income Statement';

  let cvrPassed = true;
  let cvrRuleName: string | null = null;
  let cvrMessage = 'Passes all illustrative cross-validation rules.';

  if (isBalanceSheet && costCenterOption.code !== '000') {
    cvrPassed = false;
    cvrRuleName = 'CVR_BS_DEFAULT_CC';
    cvrMessage = `Blocked by ${cvrRuleName}: balance sheet account ${accountOption.code} requires default cost center 000 rather than ${costCenterOption.code}.`;
  } else if (!isBalanceSheet && costCenterOption.code === '000') {
    cvrPassed = false;
    cvrRuleName = 'CVR_PL_REQ_OPERATIONAL_CC';
    cvrMessage = `Blocked by ${cvrRuleName}: income statement account ${accountOption.code} requires an operational cost center (210 or 320), not 000.`;
  } else if (companyOption.code === '03' && costCenterOption.code === '210') {
    cvrPassed = false;
    cvrRuleName = 'CVR_HOLDING_NO_MFG';
    cvrMessage = `Blocked by ${cvrRuleName}: holding company 03 cannot post to manufacturing cost center 210.`;
  }

  const predefinedExists = PREDEFINED_COMBINATIONS.has(combination);

  if (!cvrPassed) {
    return {
      combination,
      companyOption,
      costCenterOption,
      accountOption,
      accountType,
      statement,
      cvrPassed,
      cvrRuleName,
      cvrMessage,
      predefinedExists,
      canCreateOrUse: false,
      statusTone: 'blocked',
      statusHeadline: `Combination ${combination} rejected by Cross-Validation Rule`,
      statusDetail: cvrMessage
    };
  }

  if (!predefinedExists && !state.dynamicInsertion) {
    return {
      combination,
      companyOption,
      costCenterOption,
      accountOption,
      accountType,
      statement,
      cvrPassed: true,
      cvrRuleName: null,
      cvrMessage,
      predefinedExists: false,
      canCreateOrUse: false,
      statusTone: 'blocked',
      statusHeadline: `Combination ${combination} not pre-created (Dynamic Insertion off)`,
      statusDetail: 'Valid under cross-validation rules, but because dynamic combination creation is disabled on the structure instance, an administrator must create it first in Manage Account Combinations.'
    };
  }

  const originNote = predefinedExists
    ? 'Existing active account combination.'
    : 'New combination allowed via dynamic combination creation on the structure instance.';

  return {
    combination,
    companyOption,
    costCenterOption,
    accountOption,
    accountType,
    statement,
    cvrPassed: true,
    cvrRuleName: null,
    cvrMessage,
    predefinedExists,
    canCreateOrUse: true,
    statusTone: 'ok',
    statusHeadline: `Valid combination: ${combination} (${accountType})`,
    statusDetail: `${originNote} Balances by company ${companyOption.code} (${companyOption.name}) and reports under ${statement}.`
  };
}
