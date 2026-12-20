export type MatchLevel = '2-way' | '3-way';

export interface InvoiceMatchingState {
  matchLevel: MatchLevel;
  poQty: number;
  receiptQty: number;
  invoiceQty: number;
  orderedTolerancePct: number | null; // null represents blank (infinite variance allowed in Oracle)
  receivedTolerancePct: number | null;
}

export interface InvoiceMatchingEvaluation {
  orderedVarianceUnits: number;
  orderedVariancePct: number;
  orderedLimitQty: number | null;
  orderedHold: boolean;
  receivedVarianceUnits: number;
  receivedVariancePct: number;
  receivedLimitQty: number | null;
  receivedHold: boolean;
  hasHold: boolean;
  holdCodes: string[];
  paymentEligible: boolean;
  headline: string;
  explanation: string;
}

export const DEFAULT_INVOICE_MATCHING_STATE: InvoiceMatchingState = {
  matchLevel: '3-way',
  poQty: 100,
  receiptQty: 96,
  invoiceQty: 106,
  orderedTolerancePct: 5,
  receivedTolerancePct: 5
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function evaluateInvoiceMatching(state: InvoiceMatchingState): InvoiceMatchingEvaluation {
  const poQty = Math.max(1, state.poQty);
  const receiptQty = Math.max(0, state.receiptQty);
  const invoiceQty = Math.max(0, state.invoiceQty);

  const orderedVarianceUnits = invoiceQty - poQty;
  const orderedVariancePct = round2((orderedVarianceUnits / poQty) * 100);
  const orderedLimitQty =
    state.orderedTolerancePct === null
      ? null
      : round2(poQty * (1 + state.orderedTolerancePct / 100));
  const orderedHold = orderedLimitQty !== null && invoiceQty > orderedLimitQty;

  const receivedVarianceUnits = invoiceQty - receiptQty;
  const receivedVariancePct =
    receiptQty === 0
      ? invoiceQty > 0
        ? 100
        : 0
      : round2((receivedVarianceUnits / receiptQty) * 100);
  const receivedLimitQty =
    state.matchLevel === '3-way' && state.receivedTolerancePct !== null
      ? round2(receiptQty * (1 + state.receivedTolerancePct / 100))
      : null;
  const receivedHold =
    state.matchLevel === '3-way' &&
    state.receivedTolerancePct !== null &&
    (receiptQty === 0 ? invoiceQty > 0 : invoiceQty > (receivedLimitQty as number));

  const holdCodes: string[] = [];
  if (orderedHold) holdCodes.push('Qty Ord Hold');
  if (receivedHold) holdCodes.push('Qty Rec Hold');

  const hasHold = holdCodes.length > 0;
  const paymentEligible = !hasHold;

  let headline = 'Validation passed: ready for payment processing.';
  let explanation = '';

  if (hasHold) {
    const reasons: string[] = [];
    if (orderedHold) {
      reasons.push(
        `billed quantity (${invoiceQty}) exceeds ordered ceiling (${orderedLimitQty} units at ${state.orderedTolerancePct}% tolerance)`
      );
    }
    if (receivedHold) {
      reasons.push(
        `billed quantity (${invoiceQty}) exceeds received ceiling (${receivedLimitQty} units at ${state.receivedTolerancePct}% tolerance)`
      );
    }
    headline = `Matching hold placed (${holdCodes.join(' + ')}): payment blocked.`;
    explanation = `Invoice validation failed because ${reasons.join(' and ')}. Resolve by receiving remaining goods, updating the purchase order, correcting the invoice, or releasing the hold if authorized.`;
  } else {
    const orderedNote =
      state.orderedTolerancePct === null
        ? 'Ordered tolerance is blank (no upper variance limit applied).'
        : `Ordered check passed (${invoiceQty} <= ${orderedLimitQty} units).`;
    const receivedNote =
      state.matchLevel === '2-way'
        ? 'Receipt check skipped under 2-way matching.'
        : state.receivedTolerancePct === null
          ? 'Received tolerance is blank (no upper variance limit applied).'
          : `Received check passed (${invoiceQty} <= ${receivedLimitQty} units).`;
    explanation = `${orderedNote} ${receivedNote} Other invoice validation checks (such as price, tax, and distributions) still apply in production.`;
  }

  return {
    orderedVarianceUnits,
    orderedVariancePct,
    orderedLimitQty,
    orderedHold,
    receivedVarianceUnits,
    receivedVariancePct,
    receivedLimitQty,
    receivedHold,
    hasHold,
    holdCodes,
    paymentEligible,
    headline,
    explanation
  };
}
