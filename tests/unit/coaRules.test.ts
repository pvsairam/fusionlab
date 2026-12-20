import { describe, expect, it } from 'vitest';
import { DEFAULT_COA_STATE, evaluateCoaCombination } from '../../src/logic/coaRules';

describe('Chart of Accounts simulator rules', () => {
  it('approves a valid operational expense combination (positive)', () => {
    const res = evaluateCoaCombination(DEFAULT_COA_STATE);
    expect(res.combination).toBe('01.210.6100');
    expect(res.cvrPassed).toBe(true);
    expect(res.canCreateOrUse).toBe(true);
    expect(res.statement).toBe('Income Statement');
    expect(res.accountType).toBe('Expense');
  });

  it('blocks a P&L expense account paired with unassigned cost center 000 (negative)', () => {
    const res = evaluateCoaCombination({
      ...DEFAULT_COA_STATE,
      costCenter: '000',
      account: '6100'
    });
    expect(res.cvrPassed).toBe(false);
    expect(res.cvrRuleName).toBe('CVR_PL_REQ_OPERATIONAL_CC');
    expect(res.canCreateOrUse).toBe(false);
  });

  it('blocks a Balance Sheet cash account paired with an operational cost center (negative)', () => {
    const res = evaluateCoaCombination({
      ...DEFAULT_COA_STATE,
      costCenter: '210',
      account: '1110'
    });
    expect(res.cvrPassed).toBe(false);
    expect(res.cvrRuleName).toBe('CVR_BS_DEFAULT_CC');
    expect(res.canCreateOrUse).toBe(false);
  });

  it('blocks holding company 03 from posting to manufacturing cost center 210', () => {
    const res = evaluateCoaCombination({
      ...DEFAULT_COA_STATE,
      company: '03',
      costCenter: '210',
      account: '6100'
    });
    expect(res.cvrPassed).toBe(false);
    expect(res.cvrRuleName).toBe('CVR_HOLDING_NO_MFG');
  });

  it('enforces dynamic combination creation boundary when disabled on a non-predefined valid combination', () => {
    const allowed = evaluateCoaCombination({
      company: '02',
      costCenter: '320',
      account: '6100',
      dynamicInsertion: true,
      assembly: 100
    });
    expect(allowed.cvrPassed).toBe(true);
    expect(allowed.predefinedExists).toBe(false);
    expect(allowed.canCreateOrUse).toBe(true);

    const blocked = evaluateCoaCombination({
      company: '02',
      costCenter: '320',
      account: '6100',
      dynamicInsertion: false,
      assembly: 100
    });
    expect(blocked.cvrPassed).toBe(true);
    expect(blocked.canCreateOrUse).toBe(false);
    expect(blocked.statusTone).toBe('blocked');
  });
});
