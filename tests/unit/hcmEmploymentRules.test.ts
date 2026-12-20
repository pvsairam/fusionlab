import { describe, expect, it } from 'vitest';
import { DEFAULT_HCM_STATE, evaluateHcmEmployment } from '../../src/logic/hcmEmploymentRules';

describe('HCM Two-Tier Employment Model rules', () => {
  it('creates one Work Relationship and one Primary Assignment on initial hire (positive)', () => {
    const res = evaluateHcmEmployment(DEFAULT_HCM_STATE);
    expect(res.actionAllowed).toBe(true);
    expect(res.assignments).toHaveLength(1);
    expect(res.assignments[0].primary).toBe(true);
    expect(res.assignments[0].job).toBe('Buyer');
  });

  it('updates assignment details via Change Assignment without changing Work Relationship (positive)', () => {
    const res = evaluateHcmEmployment({
      ...DEFAULT_HCM_STATE,
      scenario: 'change-assignment'
    });
    expect(res.workRelationshipUnchanged).toBe(true);
    expect(res.assignments).toHaveLength(1);
    expect(res.assignments[0].job).toBe('Senior Buyer');
    expect(res.assignments[0].businessUnit).toBe('Corporate BU');
    expect(res.changedFields.length).toBeGreaterThan(0);
  });

  it('allows adding a secondary assignment under Multiple Assignments model (boundary)', () => {
    const res = evaluateHcmEmployment({
      model: 'multiple',
      scenario: 'secondary-assignment',
      explode: 55
    });
    expect(res.actionAllowed).toBe(true);
    expect(res.assignments).toHaveLength(2);
    expect(res.assignments.filter(a => a.primary)).toHaveLength(1);
  });

  it('blocks adding a secondary assignment under Single Assignment model (negative)', () => {
    const res = evaluateHcmEmployment({
      model: 'single',
      scenario: 'secondary-assignment',
      explode: 55
    });
    expect(res.actionAllowed).toBe(false);
    expect(res.statusTone).toBe('blocked');
    expect(res.assignments).toHaveLength(1);
  });
});
