import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LDG_STATE,
  DEFAULT_LE_PSU_STATE,
  DEFAULT_PAYROLL_FLOW_STATE,
  DEFAULT_WORKFORCE_STATE,
  evaluateLdgScope,
  evaluateLegalEmployerPsu,
  evaluatePayrollFlow,
  evaluateWorkforceStructures
} from '../../src/logic/batch3HcmRules';

describe('Batch 3 HCM & Payroll rule evaluators', () => {
  it('evaluates Workforce Structures Position Sync vs Job-Based mode', () => {
    const pos = evaluateWorkforceStructures(DEFAULT_WORKFORCE_STATE);
    expect(pos.positionSynced).toBe(true);
    expect(pos.position).toBe('BUY-01');

    const job = evaluateWorkforceStructures({ ...DEFAULT_WORKFORCE_STATE, mode: 'job-based' });
    expect(job.positionSynced).toBe(false);
    expect(job.position).toBeNull();
  });

  it('enforces one PSU per Legal Employer rule', () => {
    expect(evaluateLegalEmployerPsu(DEFAULT_LE_PSU_STATE).valid).toBe(true);
    expect(evaluateLegalEmployerPsu({ scenario: 'multi-tru' }).truCount).toBe(2);
    expect(evaluateLegalEmployerPsu({ scenario: 'invalid-two-psus' }).valid).toBe(false);
  });

  it('enforces Legislative Data Group country isolation', () => {
    expect(evaluateLdgScope(DEFAULT_LDG_STATE).currency).toBe('INR');
    expect(evaluateLdgScope({ scenario: 'uk-ldg' }).currency).toBe('GBP');
    expect(evaluateLdgScope({ scenario: 'cross-ldg-error' }).valid).toBe(false);
  });

  it('enforces Calculate Prepayments lock and reverse rollback order', () => {
    expect(evaluatePayrollFlow(DEFAULT_PAYROLL_FLOW_STATE).payrollLockedByPrepayments).toBe(true);
    expect(
      evaluatePayrollFlow({ ...DEFAULT_PAYROLL_FLOW_STATE, scenario: 'calc-error-retry' })
        .canRollbackPayrollDirectly
    ).toBe(true);
    expect(
      evaluatePayrollFlow({ ...DEFAULT_PAYROLL_FLOW_STATE, scenario: 'rollback-blocked' })
        .canRollbackPayrollDirectly
    ).toBe(false);
  });
});
