import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BALANCING_STATE,
  DEFAULT_BU_STATE,
  DEFAULT_LEDGER_STATE,
  DEFAULT_LEGAL_ENTITY_STATE,
  DEFAULT_REF_SET_STATE,
  evaluateBalancingScenario,
  evaluateBusinessUnitDesign,
  evaluateLedgerConversion,
  evaluateLegalEntityDesign,
  evaluateReferenceSetVisibility
} from '../../src/logic/enterpriseStructuresRules';

describe('Enterprise Structures Batch 1 rule evaluators', () => {
  it('evaluates Legal Entities shared vs separate ledgers and GBP/INR conflict', () => {
    const shared = evaluateLegalEntityDesign(DEFAULT_LEGAL_ENTITY_STATE);
    expect(shared.valid).toBe(true);
    expect(shared.indiaLedgerEntities).toEqual(['01', '02']);

    const conflict = evaluateLegalEntityDesign({ scenario: 'invalid-mixed' });
    expect(conflict.valid).toBe(false);

    const hcm = evaluateLegalEntityDesign({ scenario: 'hcm-roles' });
    expect(hcm.showHcmBadges).toBe(true);
  });

  it('evaluates Business Units functions, shared payments, and missing ledger block', () => {
    const ok = evaluateBusinessUnitDesign(DEFAULT_BU_STATE);
    expect(ok.valid).toBe(true);
    expect(ok.activeFunctions.length).toBe(3);

    const shared = evaluateBusinessUnitDesign({ ...DEFAULT_BU_STATE, serviceMode: 'shared-payments' });
    expect(shared.valid).toBe(true);
    expect(shared.sharedPaymentActive).toBe(true);

    const blocked = evaluateBusinessUnitDesign({ ...DEFAULT_BU_STATE, serviceMode: 'missing-ledger' });
    expect(blocked.valid).toBe(false);
  });

  it('evaluates all four Secondary Ledger data conversion levels', () => {
    const adj = evaluateLedgerConversion({ ...DEFAULT_LEDGER_STATE, conversionLevel: 'adjustment-only' });
    expect(adj.manualAdjustmentsOnly).toBe(true);
    expect(adj.replicatesJournals).toBe(false);
    expect(adj.resourceProfile).toBe('Lowest');

    const bal = evaluateLedgerConversion({ ...DEFAULT_LEDGER_STATE, conversionLevel: 'balance' });
    expect(bal.replicatesBalances).toBe(true);
    expect(bal.replicatesJournals).toBe(false);

    const sub = evaluateLedgerConversion({ ...DEFAULT_LEDGER_STATE, conversionLevel: 'subledger' });
    expect(sub.replicatesSubledger).toBe(true);
    expect(sub.resourceProfile).toBe('Highest');
  });

  it('evaluates Reference Data Set filtering (COMMON + active BU set)', () => {
    const ops = evaluateReferenceSetVisibility(DEFAULT_REF_SET_STATE);
    expect(ops.visibleRecords.some(r => r.name.includes('Net 45'))).toBe(true);
    expect(ops.hiddenRecords.some(r => r.name.includes('Net 60'))).toBe(true);

    const corpIsolated = evaluateReferenceSetVisibility({
      ...DEFAULT_REF_SET_STATE,
      activeBu: 'corp-bu'
    });
    expect(corpIsolated.visibleRecords.some(r => r.name.includes('Net 45'))).toBe(false);

    const corpPromoted = evaluateReferenceSetVisibility({
      ...DEFAULT_REF_SET_STATE,
      activeBu: 'corp-bu',
      plantTermPlacement: 'common-set'
    });
    expect(corpPromoted.visibleRecords.some(r => r.name.includes('Net 45'))).toBe(true);
  });

  it('evaluates Balancing Segment assignments and Intercompany auto-balancing', () => {
    const balanced = evaluateBalancingScenario(DEFAULT_BALANCING_STATE);
    expect(balanced.balanced).toBe(true);
    expect(balanced.intercompanyGenerated).toBe(true);

    const unbalanced = evaluateBalancingScenario({ scenario: 'cross-unbalanced' });
    expect(unbalanced.balanced).toBe(false);

    const ledgerBsv = evaluateBalancingScenario({ scenario: 'ledger-bsv' });
    expect(ledgerBsv.bsv99Active).toBe(true);
    expect(ledgerBsv.balanced).toBe(true);
  });
});
