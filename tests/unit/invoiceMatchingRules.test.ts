import { describe, expect, it } from 'vitest';
import {
  DEFAULT_INVOICE_MATCHING_STATE,
  evaluateInvoiceMatching
} from '../../src/logic/invoiceMatchingRules';

describe('Invoice Matching and Tolerance simulator rules', () => {
  it('places ordered and received holds when default 3-way invoice exceeds 5% ceilings (negative)', () => {
    const res = evaluateInvoiceMatching(DEFAULT_INVOICE_MATCHING_STATE);
    expect(res.orderedHold).toBe(true);
    expect(res.receivedHold).toBe(true);
    expect(res.hasHold).toBe(true);
    expect(res.paymentEligible).toBe(false);
    expect(res.holdCodes).toEqual(['Qty Ord Hold', 'Qty Rec Hold']);
  });

  it('passes validation when quantities are within both ordered and received tolerances (positive)', () => {
    const res = evaluateInvoiceMatching({
      matchLevel: '3-way',
      poQty: 100,
      receiptQty: 100,
      invoiceQty: 103,
      orderedTolerancePct: 5,
      receivedTolerancePct: 5
    });
    expect(res.hasHold).toBe(false);
    expect(res.paymentEligible).toBe(true);
  });

  it('treats exact tolerance ceiling as valid and 1 unit above as hold (boundary)', () => {
    const exact = evaluateInvoiceMatching({
      matchLevel: '3-way',
      poQty: 100,
      receiptQty: 100,
      invoiceQty: 105,
      orderedTolerancePct: 5,
      receivedTolerancePct: 5
    });
    expect(exact.hasHold).toBe(false);

    const strictZero = evaluateInvoiceMatching({
      matchLevel: '3-way',
      poQty: 100,
      receiptQty: 100,
      invoiceQty: 101,
      orderedTolerancePct: 0,
      receivedTolerancePct: 0
    });
    expect(strictZero.hasHold).toBe(true);
  });

  it('treats blank (null) tolerance as infinite variance allowed per Oracle docs (boundary)', () => {
    const blank = evaluateInvoiceMatching({
      matchLevel: '3-way',
      poQty: 100,
      receiptQty: 90,
      invoiceQty: 125,
      orderedTolerancePct: null,
      receivedTolerancePct: null
    });
    expect(blank.orderedHold).toBe(false);
    expect(blank.receivedHold).toBe(false);
    expect(blank.paymentEligible).toBe(true);
  });

  it('skips goods receipt check in 2-way matching (regression)', () => {
    const twoWay = evaluateInvoiceMatching({
      matchLevel: '2-way',
      poQty: 100,
      receiptQty: 0,
      invoiceQty: 100,
      orderedTolerancePct: 0,
      receivedTolerancePct: 0
    });
    expect(twoWay.receivedHold).toBe(false);
    expect(twoWay.orderedHold).toBe(false);
    expect(twoWay.paymentEligible).toBe(true);
  });
});
