import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AP_STATE,
  DEFAULT_CHANGE_RISK_STATE,
  DEFAULT_FIT_GAP_STATE,
  DEFAULT_JOURNAL_STATE,
  DEFAULT_P2P_STATE,
  DEFAULT_RECON_STATE,
  evaluateApProcess,
  evaluateBankRecon,
  evaluateChangeRisk,
  evaluateFitGap,
  evaluateJournalPosting,
  evaluateP2pFlow
} from '../../src/logic/batch2Rules';

describe('Batch 2 rule evaluators (ERP, Procurement, Methodology)', () => {
  it('evaluates GL journal posting across Open, Future Enterable, Closed, Approval, and Suspense', () => {
    expect(evaluateJournalPosting(DEFAULT_JOURNAL_STATE).canPost).toBe(true);
    expect(
      evaluateJournalPosting({ ...DEFAULT_JOURNAL_STATE, periodStatus: 'future-enterable' }).canPost
    ).toBe(false);
    expect(
      evaluateJournalPosting({ ...DEFAULT_JOURNAL_STATE, periodStatus: 'future-enterable' }).canSave
    ).toBe(true);
    expect(
      evaluateJournalPosting({ ...DEFAULT_JOURNAL_STATE, credit: 8000, suspenseEnabled: false })
        .canPost
    ).toBe(false);
    expect(
      evaluateJournalPosting({ ...DEFAULT_JOURNAL_STATE, credit: 8000, suspenseEnabled: true })
        .canPost
    ).toBe(true);
  });

  it('evaluates Invoice-to-Pay validation holds and draft accounting stages', () => {
    expect(evaluateApProcess(DEFAULT_AP_STATE).paymentEligible).toBe(true);
    const held = evaluateApProcess({ ...DEFAULT_AP_STATE, scenario: 'validation-hold' });
    expect(held.validated).toBe(false);
    expect(held.paymentEligible).toBe(false);
    expect(held.blockedAtStage).toBe(2);
  });

  it('evaluates P2P 3-way goods vs 2-way services vs unapproved PO', () => {
    expect(evaluateP2pFlow(DEFAULT_P2P_STATE).receivingRequired).toBe(true);
    expect(evaluateP2pFlow({ ...DEFAULT_P2P_STATE, mode: 'services-2way' }).receivingRequired).toBe(
      false
    );
    expect(evaluateP2pFlow({ ...DEFAULT_P2P_STATE, mode: 'po-unapproved' }).poApproved).toBe(false);
  });

  it('evaluates Bank Reconciliation matching types and unmatched bank fee exception', () => {
    expect(evaluateBankRecon(DEFAULT_RECON_STATE).reconciled).toBe(true);
    expect(evaluateBankRecon({ matchType: 'one-to-many' }).systemTxns).toBe(3);
    expect(evaluateBankRecon({ matchType: 'many-to-one' }).bankLines).toBe(3);
    expect(evaluateBankRecon({ matchType: 'unmatched-fee' }).reconciled).toBe(false);
  });

  it('evaluates Fit-Gap standard paths vs premature customization warning', () => {
    expect(evaluateFitGap(DEFAULT_FIT_GAP_STATE).recommendedPath).toBe(true);
    expect(evaluateFitGap({ caseId: 'premature-custom' }).recommendedPath).toBe(false);
    expect(evaluateFitGap({ caseId: 'premature-custom' }).upgradeRisk).toBe('High');
  });

  it('evaluates Change Impact blast radius and nonproduction testing gate', () => {
    expect(evaluateChangeRisk(DEFAULT_CHANGE_RISK_STATE).readyForProd).toBe(true);
    expect(
      evaluateChangeRisk({ scope: 'medium-tolerance', nonprodTested: false }).readyForProd
    ).toBe(false);
    expect(
      evaluateChangeRisk({ scope: 'high-coa-ledger', nonprodTested: true }).readyForProd
    ).toBe(false);
  });
});
