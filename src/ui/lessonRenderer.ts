import {
  COA_ACCOUNTS,
  COA_COMPANIES,
  COA_COST_CENTERS,
  DEFAULT_COA_STATE
} from '../logic/coaRules';
import {
  DEFAULT_INVOICE_MATCHING_STATE
} from '../logic/invoiceMatchingRules';
import { DEFAULT_HCM_STATE } from '../logic/hcmEmploymentRules';
import {
  DEFAULT_BU_STATE,
  DEFAULT_LEDGER_STATE,
  DEFAULT_REF_SET_STATE
} from '../logic/enterpriseStructuresRules';
import {
  DEFAULT_AP_STATE,
  DEFAULT_CHANGE_RISK_STATE,
  DEFAULT_JOURNAL_STATE,
  DEFAULT_P2P_STATE
} from '../logic/batch2Rules';
import {
  DEFAULT_PAYROLL_FLOW_STATE,
  DEFAULT_WORKFORCE_STATE
} from '../logic/batch3HcmRules';
import { statusLabelFor, type EnrichedTopic } from '../logic/curriculumQueries';
import type { CompleteLessonContent, DraftLessonContent } from '../types/curriculum';
import { esc } from './dom';

export function renderEnterpriseLessonHtml(): string {
  return `
<div id="enterprise-article">
  <section class="intro">
    <p class="overline">A VISUAL ESSAY · ORACLE FUSION FINANCIALS</p>
    <h1>The anatomy of an enterprise<span>.</span></h1>
    <p class="lead">Before configuring a single transaction, we need to understand how an organization exists inside Oracle Fusion Cloud. Let's take one company apart, piece by piece.</p>
    <div class="meta"><span>Interactive 3D guide</span><span>Illustrative company: Cedar Manufacturing Ltd</span></div>
  </section>

  <section id="structure" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">THE ENTERPRISE MODEL</span>
          <h2>See how it fits together.</h2>
        </div>
        <button id="reset-view" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="model" aria-label="Interactive three-dimensional conceptual model of a legal entity, business units and the primary ledger">
        <div class="fallback" id="fallback">
          <div class="fb-floor fb-legal"><span>LEGAL ENTITY</span><strong>Cedar Manufacturing Ltd</strong></div>
          <div class="fb-link"></div>
          <div class="fb-floor fb-bu"><span>BUSINESS UNITS</span><div><strong>Operations BU</strong><strong>Corporate BU</strong></div></div>
          <div class="fb-link"></div>
          <div class="fb-floor fb-ledger"><span>PRIMARY LEDGER</span><strong>India Ledger · INR</strong></div>
        </div>
        <div id="scene-labels" class="scene-labels" hidden>
          <div class="label label-legal" data-node="0">Legal entity <b>Cedar Manufacturing Ltd</b></div>
          <div class="label label-bu" data-node="1">Business unit <b>Operations BU</b></div>
          <div class="label label-bu" data-node="2">Business unit <b>Corporate BU</b></div>
          <div class="label label-ledger" data-node="3">Primary ledger <b>India Ledger · INR</b></div>
        </div>
        <div class="scene-instruction" id="scene-instruction">Use the slider to explore the layers.</div>
      </div>
      <div class="model-control">
        <div class="control-title">
          <label for="explode">Separate the layers</label>
          <output id="explode-value">65%</output>
        </div>
        <input type="range" id="explode" min="0" max="100" value="65" />
        <div class="range-label"><span>Assembled</span><span>Exploded view</span></div>
      </div>
      <div class="model-notes">
        <span><i class="dot legal"></i> Legal ownership</span>
        <span><i class="dot bu"></i> Business operations</span>
        <span><i class="dot ledger"></i> Accounting context</span>
      </div>
      <p class="figure-note">Conceptual relationships, not an Oracle screen or a strict organizational hierarchy. The business units shown share a primary ledger and default legal entity.</p>
    </div>
  </section>

  <article class="article">
    <section class="chapter">
      <h2>One enterprise, different questions.</h2>
      <p>Imagine a manufacturer in India with a factory and a head office. The same business may need three different ways to describe what happens: who is legally responsible, who processes the transaction and how it is accounted for.</p>
      <div class="definitions">
        <div>
          <span class="dot legal"></span>
          <h3>Legal entity</h3>
          <p>Who is legally responsible? Cedar Manufacturing Ltd is the registered company that enters into obligations and accounts for them.</p>
        </div>
        <div>
          <span class="dot bu"></span>
          <h3>Business unit</h3>
          <p>Who performs the work? Operations and Corporate are business units in our example. Each performs business functions and can help control access to transactions.</p>
        </div>
        <div>
          <span class="dot ledger"></span>
          <h3>Primary ledger</h3>
          <p>Where is financial activity recorded? The India Ledger provides a shared accounting context. A financial business unit must have a primary ledger and default legal entity.</p>
        </div>
      </div>
      <p>These are not interchangeable labels. A business unit may process transactions for multiple legal entities, and a ledger can serve more than one entity where the accounting and reporting requirements allow it.</p>
    </section>

    <section class="chapter" id="ledger">
      <p class="overline">THE ACCOUNTING FOUNDATION</p>
      <h2>What makes a ledger?</h2>
      <p>A primary ledger combines four essential decisions. Select each part of the following illustration to understand what it controls.</p>
      <div class="ledger-exhibit">
        <div class="stack" id="stack" aria-label="Four defining components of a primary ledger">
          <button type="button" data-part="0" aria-pressed="true" class="slab"><span class="slab-num">01</span><span><b>Chart of accounts</b><small>How activity is classified</small></span><span class="sample">01 · 210 · 6100</span></button>
          <button type="button" data-part="1" aria-pressed="false" class="slab"><span class="slab-num">02</span><span><b>Accounting calendar</b><small>When activity is reported</small></span><span class="sample">Apr · May · Jun</span></button>
          <button type="button" data-part="2" aria-pressed="false" class="slab"><span class="slab-num">03</span><span><b>Ledger currency</b><small>In what monetary unit</small></span><span class="sample">INR</span></button>
          <button type="button" data-part="3" aria-pressed="false" class="slab"><span class="slab-num">04</span><span><b>Accounting method</b><small>Which accounting rules</small></span><span class="sample">Subledger rules</span></button>
          <div class="stack-caption">INDIA PRIMARY LEDGER</div>
        </div>
        <div class="part-explanation" aria-live="polite">
          <div class="eyebrow" id="part-label">CHART OF ACCOUNTS</div>
          <h3 id="part-title">A language for every transaction.</h3>
          <p id="part-copy">Segments classify financial activity. For example, a company, cost center and natural account can identify who incurred an expense and what type it was.</p>
          <dl>
            <dt>Ask the client</dt>
            <dd id="part-question">Which legal, departmental and management reporting dimensions do you need?</dd>
            <dt>Impact to assess</dt>
            <dd id="part-risk">Reporting hierarchies, account combinations, integrations and historical comparability.</dd>
          </dl>
        </div>
      </div>
    </section>

    <section class="chapter" id="transaction">
      <p class="overline">FROM BUSINESS TO ACCOUNTING</p>
      <h2>Follow an invoice.</h2>
      <p>Suppose the factory buys office supplies for ₹10,000. Trace where the transaction is processed, which entity is responsible and where its accounting is recorded.</p>
      <div class="trace">
        <div class="trace-top">
          <label for="bu-select">Processing business unit</label>
          <select id="bu-select">
            <option value="Operations BU">Operations BU</option>
            <option value="Corporate BU">Corporate BU</option>
          </select>
        </div>
        <div class="journey" id="journey">
          <div class="station"><span class="token">1</span><b id="trace-bu">Operations BU</b><small>Supplier invoice</small></div>
          <div class="rail"></div>
          <div class="station"><span class="token">2</span><b>Payables</b><small>Subledger accounting</small></div>
          <div class="rail"></div>
          <div class="station"><span class="token">3</span><b>India Ledger</b><small>General ledger</small></div>
        </div>
        <div class="journal">
          <div class="journal-head">
            <b>Illustrative invoice accounting</b>
            <button id="run" type="button">Trace transaction</button>
          </div>
          <table>
            <thead><tr><th>Account</th><th>Debit</th><th>Credit</th></tr></thead>
            <tbody>
              <tr><td>Office supplies expense</td><td>₹10,000</td><td>-</td></tr>
              <tr><td>Accounts payable liability</td><td>-</td><td>₹10,000</td></tr>
            </tbody>
          </table>
          <p class="status" id="trace-status" aria-live="polite">Ready to trace the invoice.</p>
        </div>
      </div>
      <p class="figure-note">Simplified example, without tax, distributions or payment accounting. The actual account derivation depends on configured rules. The invoice is assumed eligible for accounting and transfer.</p>
    </section>

    <section class="chapter" id="case">
      <p class="overline">THE FUNCTIONAL CONSULTANT'S DECISION</p>
      <h2>When a client wants a new business unit.</h2>
      <p>"Our new division needs independent transaction processing and separate reports. Should we create a new ledger?"</p>
      <div class="client">
        <label for="requirement">Change the client's requirement</label>
        <select id="requirement">
          <option value="operating">Separate operating team, same accounting basis</option>
          <option value="currency">Separate statutory requirements and local currency</option>
          <option value="reporting">Additional management reporting only</option>
        </select>
        <div class="decision" aria-live="polite">
          <div>
            <span>Starting recommendation</span>
            <h3 id="decision">Evaluate an additional business unit.</h3>
            <p id="reason">A new ledger is not automatically required if the existing accounting context meets the client's needs. Confirm transaction security and reporting dimensions.</p>
          </div>
          <div>
            <span>Fit-gap and impact checks</span>
            <ul id="checks">
              <li>Confirm business functions, default legal entity and primary ledger.</li>
              <li>Review reference data, roles and data access.</li>
              <li>Test invoice, accounting, payment and reporting flows.</li>
            </ul>
          </div>
        </div>
      </div>
      <p>Before changing production, document the current setup, proposed design, alternatives, affected processes and acceptance criteria. Oracle cautions against changing fundamental ledger, calendar and chart of accounts attributes after use.</p>
    </section>

    <section class="references">
      <h2>Continue with Oracle's implementation guides.</h2>
      <a href="https://docs.oracle.com/en/cloud/saas/financials/26d/faigl/ledgers-legal-entities-balancing-segments-and-business-units.html" target="_blank" rel="noopener">Ledgers, legal entities, balancing segments and business units (26D)</a>
      <a href="https://docs.oracle.com/en/cloud/saas/financials/26a/facsf/getting-started-with-your-financials-implementation.pdf" target="_blank" rel="noopener">Getting Started with Your Financials Implementation (26A)</a>
      <a href="https://docs.oracle.com/en/cloud/saas/applications-common/26b/facia/implementing-applications.pdf" target="_blank" rel="noopener">Implementing Applications (26B)</a>
      <p>Educational examples only. Validate proposed configurations against the client's release, requirements and nonproduction environment.</p>
    </section>
  </article>
</div>`;
}

export function bindEnterpriseInteractions(root: HTMLElement): () => void {
  const parts = [
    [
      'CHART OF ACCOUNTS',
      'A language for every transaction.',
      'Segments classify financial activity. For example, a company, cost center and natural account can identify who incurred an expense and what type it was.',
      'Which legal, departmental and management reporting dimensions do you need?',
      'Reporting hierarchies, account combinations, integrations and historical comparability.'
    ],
    [
      'ACCOUNTING CALENDAR',
      'Give each transaction a period.',
      'The calendar organizes accounting dates into periods and years. A month-end close depends on that design.',
      'What is your fiscal year and period structure?',
      'Closing schedules, reports, comparisons and integrations that derive accounting periods.'
    ],
    [
      'LEDGER CURRENCY',
      'Choose the accounting currency.',
      'The primary ledger records balances in its ledger currency. Transactions in other currencies may require currency conversion.',
      'In which currency must the legal and management accounts be maintained?',
      'Exchange rate processes, revaluation, translation and statutory reporting.'
    ],
    [
      'ACCOUNTING METHOD',
      'Define the accounting representation.',
      'The accounting method supplies the subledger accounting rules used to create accounting entries.',
      'Which accounting standards and subledger accounting requirements apply?',
      'Account derivation, journal entries, reporting and regression testing.'
    ]
  ];

  const cleanups: Array<() => void> = [];

  const partButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-part]'));
  partButtons.forEach(btn => {
    const onClick = () => {
      partButtons.forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
      const idx = Number(btn.dataset.part ?? 0);
      const ids = ['part-label', 'part-title', 'part-copy', 'part-question', 'part-risk'];
      ids.forEach((id, j) => {
        const el = root.querySelector<HTMLElement>(`#${id}`);
        if (el) el.textContent = parts[idx][j];
      });
    };
    btn.addEventListener('click', onClick);
    cleanups.push(() => btn.removeEventListener('click', onClick));
  });

  const stations = Array.from(root.querySelectorAll<HTMLElement>('.station'));
  const rails = Array.from(root.querySelectorAll<HTMLElement>('.rail'));
  const buSelect = root.querySelector<HTMLSelectElement>('#bu-select');
  const traceBu = root.querySelector<HTMLElement>('#trace-bu');
  const runBtn = root.querySelector<HTMLButtonElement>('#run');
  const traceStatus = root.querySelector<HTMLElement>('#trace-status');
  let runId = 0;

  const clearTrace = () => {
    runId++;
    stations.forEach(s => s.classList.remove('active', 'done'));
    rails.forEach(r => r.classList.remove('done'));
    if (runBtn) runBtn.disabled = false;
    if (traceStatus) traceStatus.textContent = 'Ready to trace the invoice.';
  };

  if (buSelect) {
    const onBuChange = () => {
      if (traceBu) traceBu.textContent = buSelect.value;
      clearTrace();
    };
    buSelect.addEventListener('change', onBuChange);
    cleanups.push(() => buSelect.removeEventListener('change', onBuChange));
  }

  if (runBtn && buSelect && traceStatus) {
    const onRun = async () => {
      clearTrace();
      const thisRun = runId;
      runBtn.disabled = true;
      const msgs = [
        `Invoice recorded in ${buSelect.value}.`,
        'Payables creates illustrative accounting entries.',
        'Accounting transferred to the primary ledger.'
      ];
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      for (let i = 0; i < 3; i++) {
        if (thisRun !== runId) return;
        stations[i]?.classList.add('active', 'done');
        if (i > 0) rails[i - 1]?.classList.add('done');
        traceStatus.textContent = msgs[i];
        await new Promise(resolve => setTimeout(resolve, reduced ? 0 : 750));
      }
      if (thisRun === runId) runBtn.disabled = false;
    };
    runBtn.addEventListener('click', onRun);
    cleanups.push(() => {
      runId++;
      runBtn.removeEventListener('click', onRun);
    });
  }

  const decisions: Record<string, [string, string, string[]]> = {
    operating: [
      'Evaluate an additional business unit.',
      "A new ledger is not automatically required if the existing accounting context meets the client's needs. Confirm transaction security and reporting dimensions.",
      [
        'Confirm business functions, default legal entity and primary ledger.',
        'Review reference data, roles and data access.',
        'Test invoice, accounting, payment and reporting flows.'
      ]
    ],
    currency: [
      'Evaluate a separate ledger or alternate accounting representation.',
      'Confirm local statutory requirements, currency, accounting standard and reporting obligations before deciding. A reporting currency or secondary ledger may address some needs.',
      [
        'Identify statutory currency and accounting requirements.',
        'Assess legal entity assignments, currency conversion and consolidation.',
        'Test local reports, journal conversion and reconciliation.'
      ]
    ],
    reporting: [
      'Evaluate reporting dimensions first.',
      'A request for management reporting alone does not necessarily justify a separate ledger or business unit. Confirm the standard reporting dimensions and security requirements.',
      [
        'Review available cost center, company and other segments.',
        'Confirm reporting hierarchies and access requirements.',
        'Validate reports and reconcile totals before recommending a structural change.'
      ]
    ]
  };

  const reqSelect = root.querySelector<HTMLSelectElement>('#requirement');
  if (reqSelect) {
    const onReqChange = () => {
      const d = decisions[reqSelect.value];
      if (!d) return;
      const decEl = root.querySelector<HTMLElement>('#decision');
      const reasonEl = root.querySelector<HTMLElement>('#reason');
      const checksEl = root.querySelector<HTMLElement>('#checks');
      if (decEl) decEl.textContent = d[0];
      if (reasonEl) reasonEl.textContent = d[1];
      if (checksEl) {
        checksEl.innerHTML = d[2].map(item => `<li>${esc(item)}</li>`).join('');
      }
    };
    reqSelect.addEventListener('change', onReqChange);
    cleanups.push(() => reqSelect.removeEventListener('change', onReqChange));
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}

function renderCoaSceneMarkup(lesson: CompleteLessonContent): string {
  const companyOpts = COA_COMPANIES.map(
    c =>
      `<option value="${esc(c.code)}" ${c.code === DEFAULT_COA_STATE.company ? 'selected' : ''}>${esc(c.code)} · ${esc(c.name)}</option>`
  ).join('');
  const ccOpts = COA_COST_CENTERS.map(
    c =>
      `<option value="${esc(c.code)}" ${c.code === DEFAULT_COA_STATE.costCenter ? 'selected' : ''}>${esc(c.code)} · ${esc(c.name)}</option>`
  ).join('');
  const acctOpts = COA_ACCOUNTS.map(
    a =>
      `<option value="${esc(a.code)}" ${a.code === DEFAULT_COA_STATE.account ? 'selected' : ''}>${esc(a.code)} · ${esc(a.name)}</option>`
  ).join('');

  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="coa-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="coa-model" aria-label="Interactive three-dimensional Chart of Accounts code combination assembly and cross-validation gate">
        <div class="fallback" id="coa-fallback">
          <div class="fb-floor fb-legal"><span>PRIMARY BALANCING SEGMENT</span><strong data-coa-fb="0">01 · Cedar India</strong></div>
          <div class="fb-floor fb-bu"><span>COST CENTER SEGMENT</span><strong data-coa-fb="1">210 · Manufacturing</strong></div>
          <div class="fb-floor fb-ledger"><span>NATURAL ACCOUNT SEGMENT</span><strong data-coa-fb="2">6100 · Office Supplies</strong></div>
          <div class="visual-result" data-coa-fb="3">01.210.6100 (Income Statement)</div>
        </div>
        <div id="coa-labels" class="scene-labels" hidden>
          <div class="label label-legal">Primary balancing <b>01 · Cedar India</b></div>
          <div class="label label-bu">Cost center <b>210 · Manufacturing</b></div>
          <div class="label label-ledger">Natural account <b>6100 · Office Supplies</b></div>
          <div class="label label-neutral">CVR & dock <b>Valid · 01.210.6100</b></div>
        </div>
        <div class="scene-instruction" id="coa-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="preset-strip" aria-label="Illustrative consulting scenarios">
        <span class="preset-label">Try scenario:</span>
        <button type="button" class="preset-btn" data-coa-preset="valid-expense">Valid expense (01.210.6100)</button>
        <button type="button" class="preset-btn" data-coa-preset="cvr-expense-000">CVR block: Expense on CC 000</button>
        <button type="button" class="preset-btn" data-coa-preset="cvr-cash-210">CVR block: Cash on CC 210</button>
        <button type="button" class="preset-btn" data-coa-preset="dynamic-off">Dynamic Insertion off</button>
      </div>

      <div class="scene-controls-grid">
        <div class="scene-field">
          <label for="coa-company">Segment 1: Company (Balancing)</label>
          <select id="coa-company">${companyOpts}</select>
        </div>
        <div class="scene-field">
          <label for="coa-cc">Segment 2: Cost Center</label>
          <select id="coa-cc">${ccOpts}</select>
        </div>
        <div class="scene-field">
          <label for="coa-account">Segment 3: Natural Account</label>
          <select id="coa-account">${acctOpts}</select>
        </div>
      </div>

      <div class="scene-toggle-row">
        <label class="check-label" for="coa-dynamic">
          <input id="coa-dynamic" type="checkbox" ${DEFAULT_COA_STATE.dynamicInsertion ? 'checked' : ''} />
          <span>Allow dynamic combination creation (Structure Instance setting)</span>
        </label>
        <div class="code-chip" id="coa-code-display" aria-label="Assembled code combination">01.210.6100</div>
      </div>

      <div class="model-control">
        <div class="control-title">
          <label for="coa-assembly">Assemble segments through CVR gate</label>
          <output id="coa-assembly-value">${DEFAULT_COA_STATE.assembly}%</output>
        </div>
        <input type="range" id="coa-assembly" min="0" max="100" value="${DEFAULT_COA_STATE.assembly}" />
        <div class="range-label"><span>Independent segments</span><span>Assembled code combination</span></div>
      </div>

      <div class="scene-status-panel" id="coa-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot legal"></i> Primary balancing segment</span>
        <span><i class="dot bu"></i> Cost center segment</span>
        <span><i class="dot ledger"></i> Natural account segment</span>
        <span><i class="dot hold-dot"></i> CVR block</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderInvoiceSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="inv-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="inv-model" aria-label="Interactive three-dimensional Invoice Matching quantity comparison and hold gate model">
        <div class="fallback" id="inv-fallback">
          <div class="vizbars">
            <div class="vizbar"><span>PO ordered</span><div class="vizbar-track"><div id="inv-fb-po" class="vizbar-fill" style="width:80%;background:#517ca4"></div></div><b>100</b></div>
            <div class="vizbar"><span>Received</span><div class="vizbar-track"><div id="inv-fb-rec" class="vizbar-fill" style="width:76.8%"></div></div><b id="inv-fb-rec-v">96</b></div>
            <div class="vizbar"><span>Invoiced</span><div class="vizbar-track"><div id="inv-fb-qty" class="vizbar-fill" style="width:84.8%;background:#b85233"></div></div><b id="inv-fb-qty-v">106</b></div>
          </div>
          <div class="visual-result warning" id="inv-fb-verdict">Matching hold placed</div>
        </div>
        <div id="inv-labels" class="scene-labels" hidden>
          <div class="label label-ledger">Purchase order <b>100 units ordered</b></div>
          <div class="label label-bu">Goods receipt <b>96 units received</b></div>
          <div class="label label-legal">Supplier invoice <b>106 units billed</b></div>
          <div class="label label-hold">Validation hold <b>Qty Ord Hold</b></div>
        </div>
        <div class="scene-instruction" id="inv-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="preset-strip" aria-label="Illustrative Payables matching scenarios">
        <span class="preset-label">Try scenario:</span>
        <button type="button" class="preset-btn" data-inv-preset="3way-hold">3-Way hold (short receipt)</button>
        <button type="button" class="preset-btn" data-inv-preset="3way-pass">3-Way pass (within 5%)</button>
        <button type="button" class="preset-btn" data-inv-preset="strict-zero">Strict 0% tolerance</button>
        <button type="button" class="preset-btn" data-inv-preset="blank-trap">Blank tolerance trap</button>
        <button type="button" class="preset-btn" data-inv-preset="2way-service">2-Way service match</button>
      </div>

      <div class="scene-controls-grid cols-2">
        <div class="scene-field">
          <label for="inv-match-level">Match approval level (PO schedule)</label>
          <select id="inv-match-level">
            <option value="3-way" ${DEFAULT_INVOICE_MATCHING_STATE.matchLevel === '3-way' ? 'selected' : ''}>3-Way Match (PO + Receipt + Invoice)</option>
            <option value="2-way" ${DEFAULT_INVOICE_MATCHING_STATE.matchLevel === '2-way' ? 'selected' : ''}>2-Way Match (PO + Invoice only)</option>
          </select>
        </div>
        <div class="scene-field">
          <label class="check-label" for="inv-blank-tol" style="margin-top:26px">
            <input id="inv-blank-tol" type="checkbox" />
            <span>Leave tolerance blank (Oracle allows infinite variance)</span>
          </label>
        </div>
      </div>

      <div class="model-control">
        <div class="control-title">
          <label for="inv-receipt">Goods receipt quantity (PO fixed at 100 units)</label>
          <output id="inv-receipt-val">${DEFAULT_INVOICE_MATCHING_STATE.receiptQty} units</output>
        </div>
        <input type="range" id="inv-receipt" min="0" max="120" value="${DEFAULT_INVOICE_MATCHING_STATE.receiptQty}" />

        <div class="control-title">
          <label for="inv-qty">Supplier invoice billed quantity</label>
          <output id="inv-qty-val">${DEFAULT_INVOICE_MATCHING_STATE.invoiceQty} units</output>
        </div>
        <input type="range" id="inv-qty" min="80" max="125" value="${DEFAULT_INVOICE_MATCHING_STATE.invoiceQty}" />

        <div class="control-title">
          <label for="inv-tol">Ordered & received percentage tolerance</label>
          <output id="inv-tol-val">${DEFAULT_INVOICE_MATCHING_STATE.orderedTolerancePct}%</output>
        </div>
        <input type="range" id="inv-tol" min="0" max="20" value="${DEFAULT_INVOICE_MATCHING_STATE.orderedTolerancePct}" />
        <div class="range-label"><span>0% (strict zero variance)</span><span>20%</span></div>
      </div>

      <div class="scene-status-panel warning" id="inv-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot ledger"></i> PO ordered (100)</span>
        <span><i class="dot bu"></i> Goods receipt</span>
        <span><i class="dot legal"></i> Supplier invoice</span>
        <span><i class="dot hold-dot"></i> Variance over tolerance / Hold</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderHcmSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="hcm-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="hcm-model" aria-label="Interactive three-dimensional HCM two-tier employment model showing Person, Work Relationship, Assignments, and Workforce Structures">
        <div class="fallback" id="hcm-fallback">
          <div class="fb-floor fb-legal"><span>PERSON &amp; WORK RELATIONSHIP (TIER 1)</span><strong>Anika Sharma (#1042) · Cedar Manufacturing Ltd</strong></div>
          <div class="fb-link"></div>
          <div class="fb-floor fb-bu"><span>PRIMARY ASSIGNMENT (TIER 2)</span><strong id="hcm-fb-asg">E1042-1: Buyer · Procurement (Operations BU)</strong></div>
          <div class="visual-result" id="hcm-fb-sec" hidden></div>
        </div>
        <div id="hcm-labels" class="scene-labels" hidden>
          <div class="label label-neutral">Person record <b>Anika Sharma · #1042</b></div>
          <div class="label label-legal">Tier 1 · Work relationship <b>Cedar Manufacturing Ltd (Employee)</b></div>
          <div class="label label-bu">Tier 2 · Primary E1042-1 <b>Buyer · Procurement</b></div>
          <div class="label label-ledger">Workforce structure <b>Operations BU · Bengaluru Plant</b></div>
        </div>
        <div class="scene-instruction" id="hcm-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="preset-strip" aria-label="Illustrative HCM employment scenarios">
        <span class="preset-label">Try scenario:</span>
        <button type="button" class="preset-btn" data-hcm-preset="hire">Initial hire (Plant)</button>
        <button type="button" class="preset-btn" data-hcm-preset="promotion">Change Assignment (HQ promotion)</button>
        <button type="button" class="preset-btn" data-hcm-preset="secondary-ok">Add secondary (Multiple model)</button>
        <button type="button" class="preset-btn" data-hcm-preset="secondary-blocked">Blocked secondary (Single model)</button>
      </div>

      <div class="scene-controls-grid cols-2">
        <div class="scene-field">
          <label for="hcm-emp-model">Two-tier employment model (Enterprise / Legal Employer)</label>
          <select id="hcm-emp-model">
            <option value="multiple" ${DEFAULT_HCM_STATE.model === 'multiple' ? 'selected' : ''}>Two-Tier Multiple Assignments</option>
            <option value="single" ${DEFAULT_HCM_STATE.model === 'single' ? 'selected' : ''}>Two-Tier Single Assignment</option>
          </select>
        </div>
        <div class="scene-field">
          <label>Lifecycle action</label>
          <div class="segmented-controls" style="padding:0">
            <button type="button" class="seg-btn" data-hcm-scenario="hire" aria-pressed="true">1. Initial Hire</button>
            <button type="button" class="seg-btn" data-hcm-scenario="change-assignment" aria-pressed="false">2. Change Assignment</button>
            <button type="button" class="seg-btn" data-hcm-scenario="secondary-assignment" aria-pressed="false">3. Add Secondary</button>
          </div>
        </div>
      </div>

      <div class="model-control">
        <div class="control-title">
          <label for="hcm-explode">Separate employment tiers</label>
          <output id="hcm-explode-val">${DEFAULT_HCM_STATE.explode}%</output>
        </div>
        <input type="range" id="hcm-explode" min="0" max="100" value="${DEFAULT_HCM_STATE.explode}" />
        <div class="range-label"><span>Compact</span><span>Exploded tiers</span></div>
      </div>

      <div class="scene-status-panel" id="hcm-status-box" aria-live="polite"></div>
      <div class="asg-summary-wrap" id="hcm-assignment-summary"></div>

      <div class="model-notes">
        <span><i class="dot legal"></i> Tier 1: Work relationship &amp; Legal employer</span>
        <span><i class="dot bu"></i> Tier 2: Primary assignment</span>
        <span><i class="dot ledger"></i> Secondary assignment / Corporate BU</span>
        <span><i class="dot hold-dot"></i> Blocked by Single Assignment</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderLegalEntitiesSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="le-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="le-model" aria-label="Interactive three-dimensional Legal Entities and statutory ledgers model">
        <div class="fallback" id="le-fallback">
          <div class="fb-floor fb-legal"><span>LEGAL ENTITIES</span><strong>Cedar India (01) · Cedar Exports (02) · Cedar UK (03)</strong></div>
          <div class="fb-link"></div>
          <div class="fb-floor fb-ledger"><span>PRIMARY LEDGERS</span><strong>India Primary Ledger (INR) · UK Primary Ledger (GBP)</strong></div>
          <div class="visual-result" id="le-fb-verdict">Two Indian legal entities sharing India Primary Ledger (INR).</div>
        </div>
        <div id="le-labels" class="scene-labels" hidden>
          <div class="label label-legal">Legal entity <b>Cedar India Ltd (01)</b></div>
          <div class="label label-legal">Legal entity <b>Cedar Exports Ltd (02)</b></div>
          <div class="label label-bu">Legal entity <b>Cedar UK Ltd (03)</b></div>
          <div class="label label-ledger">Primary ledgers <b>India INR · UK GBP</b></div>
        </div>
        <div class="scene-instruction" id="le-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="segmented-controls" role="group" aria-label="Legal entity design scenarios">
        <button type="button" class="seg-btn" data-le-scenario="india-shared" aria-pressed="true">1. Shared India Ledger (01 &amp; 02)</button>
        <button type="button" class="seg-btn" data-le-scenario="uk-separate" aria-pressed="false">2. Dedicated UK Ledger (03 GBP)</button>
        <button type="button" class="seg-btn" data-le-scenario="invalid-mixed" aria-pressed="false">3. Conflict: UK GBP in INR Ledger</button>
        <button type="button" class="seg-btn" data-le-scenario="hcm-roles" aria-pressed="false">4. HCM Legal Employer &amp; PSU</button>
      </div>

      <div class="scene-status-panel" id="le-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot legal"></i> India legal entities (INR)</span>
        <span><i class="dot bu"></i> UK entity / HCM designations</span>
        <span><i class="dot ledger"></i> Statutory primary ledgers</span>
        <span><i class="dot hold-dot"></i> Currency / standard conflict</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderBusinessUnitsSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="bu-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="bu-model" aria-label="Interactive three-dimensional Business Units, business functions, and shared services model">
        <div class="fallback" id="bu-fallback">
          <div class="fb-floor fb-bu"><span>BUSINESS UNITS</span><div><strong>Operations BU</strong><strong>Corporate BU</strong></div></div>
          <div class="fb-link"></div>
          <div class="fb-floor fb-ledger"><span>FINANCIAL REPORTING CONTEXT</span><strong>India Primary Ledger · Cedar India Ltd</strong></div>
          <div class="visual-result" id="bu-fb-verdict">Operations BU active.</div>
        </div>
        <div id="bu-labels" class="scene-labels" hidden>
          <div class="label label-bu">Operations BU <b>3 functions active</b></div>
          <div class="label label-neutral">Corporate BU <b>Independent access</b></div>
          <div class="label label-legal">Business functions <b>Payables · Procurement</b></div>
          <div class="label label-ledger">Primary ledger <b>India Ledger · Cedar Ltd</b></div>
        </div>
        <div class="scene-instruction" id="bu-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="preset-strip" aria-label="Business unit presets">
        <span class="preset-label">Try scenario:</span>
        <button type="button" class="preset-btn" data-bu-preset="self-service">Self-service Operations BU</button>
        <button type="button" class="preset-btn" data-bu-preset="shared-payments">Shared services (Corporate pays)</button>
        <button type="button" class="preset-btn" data-bu-preset="missing-ledger">Missing ledger validation error</button>
      </div>

      <div class="scene-controls-grid cols-2">
        <div class="scene-field">
          <label for="bu-service-mode">Operating and shared services mode</label>
          <select id="bu-service-mode">
            <option value="self-service" ${DEFAULT_BU_STATE.serviceMode === 'self-service' ? 'selected' : ''}>Independent self-service BU</option>
            <option value="shared-payments">Shared services: Corporate BU pays for Operations BU</option>
            <option value="missing-ledger">Error check: Financial function with no Primary Ledger</option>
          </select>
        </div>
        <div class="scene-field">
          <label>Enabled business functions (Operations BU)</label>
          <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:6px">
            <label class="check-label"><input id="bu-fn-inv" type="checkbox" ${DEFAULT_BU_STATE.apInvoicing ? 'checked' : ''} /><span>AP Invoicing</span></label>
            <label class="check-label"><input id="bu-fn-pay" type="checkbox" ${DEFAULT_BU_STATE.apPayment ? 'checked' : ''} /><span>AP Payment</span></label>
            <label class="check-label"><input id="bu-fn-proc" type="checkbox" ${DEFAULT_BU_STATE.procurement ? 'checked' : ''} /><span>Procurement</span></label>
            <label class="check-label"><input id="bu-fn-bill" type="checkbox" ${DEFAULT_BU_STATE.billing ? 'checked' : ''} /><span>Billing</span></label>
          </div>
        </div>
      </div>

      <div class="scene-status-panel" id="bu-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot bu"></i> Enabled business functions</span>
        <span><i class="dot legal"></i> Shared services payment bridge</span>
        <span><i class="dot ledger"></i> Primary ledger &amp; default legal entity</span>
        <span><i class="dot hold-dot"></i> Configuration block</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderLedgersSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="ldg-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="ldg-model" aria-label="Interactive three-dimensional Primary Ledger, Secondary Ledger conversion levels, and Reporting Currency model">
        <div class="fallback" id="ldg-fallback">
          <div class="fb-floor fb-ledger"><span>PRIMARY LEDGER (4Cs)</span><strong>India Ledger · INR · Ind AS</strong></div>
          <div class="fb-link"></div>
          <div class="fb-floor fb-legal"><span>SECONDARY LEDGER &amp; REPORTING CURRENCY</span><strong>Group IFRS Secondary Ledger · USD Reporting Currency</strong></div>
          <div class="visual-result" id="ldg-fb-verdict">Journal Level Secondary Ledger active.</div>
        </div>
        <div id="ldg-labels" class="scene-labels" hidden>
          <div class="label label-ledger">Primary ledger (4Cs) <b>India Ledger · INR</b></div>
          <div class="label label-neutral">Conversion bridge <b>Journal Level</b></div>
          <div class="label label-legal">Secondary ledger <b>Group IFRS</b></div>
          <div class="label label-bu">Reporting currency <b>USD presentation</b></div>
        </div>
        <div class="scene-instruction" id="ldg-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="preset-strip" aria-label="Conversion level presets">
        <span class="preset-label">Compare level:</span>
        <button type="button" class="preset-btn" data-ldg-preset="adjustment-only">Adjustment Only (lowest cost)</button>
        <button type="button" class="preset-btn" data-ldg-preset="balance">Balance Level</button>
        <button type="button" class="preset-btn" data-ldg-preset="journal">Journal Level</button>
        <button type="button" class="preset-btn" data-ldg-preset="subledger">Subledger Level (full detail)</button>
      </div>

      <div class="scene-controls-grid cols-2">
        <div class="scene-field">
          <label for="ldg-level">Secondary ledger data conversion level</label>
          <select id="ldg-level">
            <option value="adjustment-only">Adjustment Only (manual adjustments only)</option>
            <option value="balance">Balance Level (GL balances)</option>
            <option value="journal" ${DEFAULT_LEDGER_STATE.conversionLevel === 'journal' ? 'selected' : ''}>Journal Level (GL journals &amp; balances)</option>
            <option value="subledger">Subledger Level (subledger + GL + balances)</option>
          </select>
        </div>
        <div class="scene-field">
          <label class="check-label" for="ldg-rc-toggle" style="margin-top:26px">
            <input id="ldg-rc-toggle" type="checkbox" ${DEFAULT_LEDGER_STATE.reportingCurrency ? 'checked' : ''} />
            <span>Attach USD Reporting Currency (currency presentation only)</span>
          </label>
        </div>
      </div>

      <div class="model-control">
        <div class="control-title">
          <label for="ldg-flow">Scrub accounting replication flow</label>
          <output id="ldg-flow-val">${DEFAULT_LEDGER_STATE.flowProgress}%</output>
        </div>
        <input type="range" id="ldg-flow" min="0" max="100" value="${DEFAULT_LEDGER_STATE.flowProgress}" />
        <div class="range-label"><span>Primary ledger entry</span><span>Replicated in Secondary</span></div>
      </div>

      <div class="scene-status-panel" id="ldg-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot ledger"></i> Primary Ledger (4Cs)</span>
        <span><i class="dot legal"></i> Secondary Ledger (IFRS)</span>
        <span><i class="dot bu"></i> Subledger rail / USD Reporting Currency</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderReferenceSetsSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="rds-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="rds-model" aria-label="Interactive three-dimensional Reference Data Sets sharing model">
        <div class="fallback" id="rds-fallback">
          <div class="fb-floor fb-ledger"><span>GLOBAL COMMON SET</span><strong>Shared across every Business Unit</strong></div>
          <div class="fb-link"></div>
          <div class="fb-floor fb-bu"><span>CUSTOM BU SETS</span><div><strong>OPS_SET</strong><strong>CORP_SET</strong></div></div>
          <div class="visual-result" id="rds-fb-verdict">Operations BU sees COMMON + OPS_SET.</div>
        </div>
        <div id="rds-labels" class="scene-labels" hidden>
          <div class="label label-ledger">Global set <b>COMMON (shared by all)</b></div>
          <div class="label label-bu">Ops set <b>OPS_SET (active)</b></div>
          <div class="label label-legal">Corp set <b>CORP_SET (isolated)</b></div>
          <div class="label label-neutral">Transaction LOV <b>Operations BU</b></div>
        </div>
        <div class="scene-instruction" id="rds-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="preset-strip" aria-label="Reference set sharing presets">
        <span class="preset-label">Try scenario:</span>
        <button type="button" class="preset-btn" data-rds-preset="ops-isolated">Operations BU view</button>
        <button type="button" class="preset-btn" data-rds-preset="corp-isolated">Corporate BU view (hides OPS_SET)</button>
        <button type="button" class="preset-btn" data-rds-preset="promote-common">Move Plant term to COMMON</button>
      </div>

      <div class="scene-controls-grid">
        <div class="scene-field">
          <label for="rds-bu">Transaction Business Unit (Determinant)</label>
          <select id="rds-bu">
            <option value="ops-bu" ${DEFAULT_REF_SET_STATE.activeBu === 'ops-bu' ? 'selected' : ''}>Operations BU (OPS_SET)</option>
            <option value="corp-bu">Corporate BU (CORP_SET)</option>
          </select>
        </div>
        <div class="scene-field">
          <label for="rds-obj">Reference data object</label>
          <select id="rds-obj">
            <option value="payment-terms" selected>Payables Payment Terms</option>
            <option value="locations">HCM Locations</option>
            <option value="ar-types">Receivables Transaction Types</option>
          </select>
        </div>
        <div class="scene-field">
          <label for="rds-placement">Plant-specific record placement</label>
          <select id="rds-placement">
            <option value="ops-set" selected>Isolated in OPS_SET</option>
            <option value="common-set">Shared in COMMON Set</option>
          </select>
        </div>
      </div>

      <div class="scene-status-panel" id="rds-status-box" aria-live="polite"></div>
      <div class="asg-summary-wrap" id="rds-lov-preview"></div>

      <div class="model-notes">
        <span><i class="dot ledger"></i> Global COMMON Set</span>
        <span><i class="dot bu"></i> OPS_SET (Operations BU)</span>
        <span><i class="dot legal"></i> CORP_SET (Corporate BU)</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderBalancingSegmentsSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="ic-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="ic-model" aria-label="Interactive three-dimensional Balancing Segment Values and Intercompany auto-balancing scale">
        <div class="fallback" id="ic-fallback">
          <div class="fb-floor fb-legal"><span>LEGAL ENTITY BSVs (ASSIGNED FIRST)</span><strong>BSV 01 (Cedar India) · BSV 02 (Cedar Exports)</strong></div>
          <div class="fb-link"></div>
          <div class="fb-floor fb-ledger"><span>LEDGER-ONLY BSV POOL</span><strong>BSV 99 (Non-Legal-Entity Corporate Adjustments)</strong></div>
          <div class="visual-result" id="ic-fb-verdict">Intercompany Balancing Rules automatically balanced BSV 01 and BSV 02.</div>
        </div>
        <div id="ic-labels" class="scene-labels" hidden>
          <div class="label label-legal">BSV 01 · Cedar India <b>Dr 10,000 / Cr 10,000</b></div>
          <div class="label label-bu">BSV 02 · Cedar Exports <b>Dr 10,000 / Cr 10,000</b></div>
          <div class="label label-neutral">IC balancing API <b>Auto Due To / Due From</b></div>
          <div class="label label-ledger">BSV 99 · Ledger pool <b>Unassigned to LE</b></div>
        </div>
        <div class="scene-instruction" id="ic-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="segmented-controls" role="group" aria-label="Balancing segment scenarios">
        <button type="button" class="seg-btn" data-ic-scenario="single-entity" aria-pressed="false">1. Single Entity (01 Dr = 01 Cr)</button>
        <button type="button" class="seg-btn" data-ic-scenario="cross-unbalanced" aria-pressed="false">2. Cross-Entity Unbalanced</button>
        <button type="button" class="seg-btn" data-ic-scenario="cross-auto-balanced" aria-pressed="true">3. Intercompany Auto-Balanced</button>
        <button type="button" class="seg-btn" data-ic-scenario="ledger-bsv" aria-pressed="false">4. Ledger-Only BSV 99</button>
      </div>

      <div class="scene-status-panel" id="ic-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot legal"></i> BSV 01 (Cedar India)</span>
        <span><i class="dot bu"></i> BSV 02 (Cedar Exports)</span>
        <span><i class="dot ledger"></i> BSV 99 (Ledger-only pool)</span>
        <span><i class="dot hold-dot"></i> Out-of-balance error</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderJournalsSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="jrn-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="jrn-model" aria-label="Interactive three-dimensional General Ledger journal balancing, period status, and approval model">
        <div class="fallback" id="jrn-fallback">
          <div class="fb-floor fb-ledger"><span>JOURNAL BATCH</span><strong>Dr ₹10,000 vs Cr ₹10,000 · Period Gate · BPM Approval</strong></div>
          <div class="fb-link"></div>
          <div class="fb-floor fb-bu"><span>TRIAL BALANCE</span><strong>India Primary Ledger</strong></div>
          <div class="visual-result" id="jrn-fb-verdict">Journal posted cleanly to Trial Balance.</div>
        </div>
        <div id="jrn-labels" class="scene-labels" hidden>
          <div class="label label-ledger">Journal lines <b>Dr 10,000 / Cr 10,000</b></div>
          <div class="label label-bu">Period gate <b>open</b></div>
          <div class="label label-legal">BPM approval <b>Approved</b></div>
          <div class="label label-neutral">Trial balance <b>Updated</b></div>
        </div>
        <div class="scene-instruction" id="jrn-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="preset-strip" aria-label="Journal posting scenarios">
        <span class="preset-label">Try scenario:</span>
        <button type="button" class="preset-btn" data-jrn-preset="clean">Balanced &amp; Posted (Open)</button>
        <button type="button" class="preset-btn" data-jrn-preset="future">Future Enterable (Saved only)</button>
        <button type="button" class="preset-btn" data-jrn-preset="unbalanced">Unbalanced (Blocked)</button>
        <button type="button" class="preset-btn" data-jrn-preset="suspense">Unbalanced + Suspense on</button>
      </div>

      <div class="scene-controls-grid cols-2">
        <div class="scene-field">
          <label for="jrn-period">Accounting period status</label>
          <select id="jrn-period">
            <option value="open" selected>Open (entry and posting allowed)</option>
            <option value="future-enterable">Future Enterable (save only, posting blocked)</option>
            <option value="closed">Closed (entry and posting blocked)</option>
          </select>
        </div>
        <div class="scene-field">
          <label>Ledger &amp; workflow controls</label>
          <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:6px">
            <label class="check-label"><input id="jrn-approval" type="checkbox" ${DEFAULT_JOURNAL_STATE.approvalGranted ? 'checked' : ''} /><span>BPM Approval granted</span></label>
            <label class="check-label"><input id="jrn-suspense" type="checkbox" /><span>Enable Suspense account</span></label>
          </div>
        </div>
      </div>

      <div class="model-control">
        <div class="control-title">
          <label for="jrn-credit">Credit total (Debit fixed at ₹10,000)</label>
          <output id="jrn-credit-val">₹10,000</output>
        </div>
        <input type="range" id="jrn-credit" min="6000" max="12000" step="500" value="${DEFAULT_JOURNAL_STATE.credit}" />
        <div class="range-label"><span>₹6,000 (short)</span><span>₹10,000 (balanced)</span><span>₹12,000</span></div>
      </div>

      <div class="scene-status-panel" id="jrn-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot ledger"></i> Debit / Credit journal scale</span>
        <span><i class="dot bu"></i> Period gate &amp; Trial Balance</span>
        <span><i class="dot legal"></i> BPM approval arch</span>
        <span><i class="dot hold-dot"></i> Posting blocked</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderApProcessSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="ap-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="ap-model" aria-label="Interactive three-dimensional Accounts Payable Invoice to Pay lifecycle model">
        <div class="fallback" id="ap-fallback">
          <div class="fb-floor fb-legal"><span>AP LIFECYCLE</span><strong>Invoice Capture -> Validation -> Create Accounting -> PPR Payment</strong></div>
          <div class="visual-result" id="ap-fb-verdict">Invoice-to-Pay complete.</div>
        </div>
        <div id="ap-labels" class="scene-labels" hidden>
          <div class="label label-legal">1. Capture <b>Supplier invoice</b></div>
          <div class="label label-bu">2. Validation <b>Validated</b></div>
          <div class="label label-ledger">3. Accounting <b>Final to GL</b></div>
          <div class="label label-bu">4. Payment PPR <b>Eligible</b></div>
        </div>
        <div class="scene-instruction" id="ap-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="segmented-controls" role="group" aria-label="Invoice to pay scenarios">
        <button type="button" class="seg-btn" data-ap-scenario="clean-ppr" aria-pressed="true">1. Clean Invoice to PPR</button>
        <button type="button" class="seg-btn" data-ap-scenario="validation-hold" aria-pressed="false">2. Validation Hold (Blocks Pay)</button>
        <button type="button" class="seg-btn" data-ap-scenario="unaccounted-draft" aria-pressed="false">3. Draft Accounting Only</button>
        <button type="button" class="seg-btn" data-ap-scenario="po-matched" aria-pressed="false">4. PO-Matched Settlement</button>
      </div>

      <div class="model-control">
        <div class="control-title">
          <label for="ap-progress">Scrub invoice through AP lifecycle</label>
          <output id="ap-progress-val">${DEFAULT_AP_STATE.stageProgress}%</output>
        </div>
        <input type="range" id="ap-progress" min="0" max="100" value="${DEFAULT_AP_STATE.stageProgress}" />
        <div class="range-label"><span>Invoice entry</span><span>Validation</span><span>GL Accounting</span><span>Payment PPR</span></div>
      </div>

      <div class="scene-status-panel" id="ap-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot legal"></i> Supplier invoice</span>
        <span><i class="dot ledger"></i> Subledger accounting to GL</span>
        <span><i class="dot bu"></i> PPR payment vault</span>
        <span><i class="dot hold-dot"></i> Validation hold</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderP2pSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="p2p-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="p2p-model" aria-label="Interactive three-dimensional Procure to Pay five-station cross-pillar campus">
        <div class="fallback" id="p2p-fallback">
          <div class="fb-floor fb-bu"><span>PROCURE TO PAY</span><strong>Requisition -> Purchase Order -> Receipt -> Invoice -> Payment</strong></div>
          <div class="visual-result" id="p2p-fb-verdict">Full 3-Way Goods P2P active.</div>
        </div>
        <div id="p2p-labels" class="scene-labels" hidden>
          <div class="label label-legal">Procurement <b>Req -> Approved PO</b></div>
          <div class="label label-bu">Receiving <b>Goods Receipt</b></div>
          <div class="label label-ledger">Payables <b>Invoice Match</b></div>
          <div class="label label-bu">Payments <b>Bank Settlement</b></div>
        </div>
        <div class="scene-instruction" id="p2p-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="segmented-controls" role="group" aria-label="Procure to pay modes">
        <button type="button" class="seg-btn" data-p2p-mode="goods-3way" aria-pressed="true">1. Goods (3-Way P2P)</button>
        <button type="button" class="seg-btn" data-p2p-mode="services-2way" aria-pressed="false">2. Services (2-Way Bypass Receipt)</button>
        <button type="button" class="seg-btn" data-p2p-mode="po-unapproved" aria-pressed="false">3. Unapproved PO Hold</button>
      </div>

      <div class="model-control">
        <div class="control-title">
          <label for="p2p-progress">Trace order across pillars</label>
          <output id="p2p-progress-val">${DEFAULT_P2P_STATE.stageProgress}%</output>
        </div>
        <input type="range" id="p2p-progress" min="0" max="100" value="${DEFAULT_P2P_STATE.stageProgress}" />
        <div class="range-label"><span>Requisition</span><span>PO</span><span>Receiving</span><span>Invoice</span><span>Payment</span></div>
      </div>

      <div class="scene-status-panel" id="p2p-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot legal"></i> Procurement (Req &amp; PO)</span>
        <span><i class="dot bu"></i> SCM Receiving dock</span>
        <span><i class="dot ledger"></i> Financials Payables &amp; Payment</span>
        <span><i class="dot hold-dot"></i> Approval block</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderReconSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="rec-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="rec-model" aria-label="Interactive three-dimensional Cash Management bank statement reconciliation matching model">
        <div class="fallback" id="rec-fallback">
          <div class="fb-floor fb-ledger"><span>BANK STATEMENT LINES</span><strong>Matched through Autoreconciliation Rule Sets</strong></div>
          <div class="fb-link"></div>
          <div class="fb-floor fb-bu"><span>FUSION AP / AR TRANSACTIONS</span><strong>Payments &amp; Receipts</strong></div>
          <div class="visual-result" id="rec-fb-verdict">One-to-One match reconciled.</div>
        </div>
        <div id="rec-labels" class="scene-labels" hidden>
          <div class="label label-ledger">Bank statement <b>1 line</b></div>
          <div class="label label-neutral">Matching rule <b>one-to-one</b></div>
          <div class="label label-bu">Fusion AP / AR <b>1 txn</b></div>
          <div class="label label-bu">Cash status <b>Reconciled</b></div>
        </div>
        <div class="scene-instruction" id="rec-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="segmented-controls" role="group" aria-label="Bank reconciliation matching types">
        <button type="button" class="seg-btn" data-rec-type="one-to-one" aria-pressed="true">1. One-to-One (Seq 10)</button>
        <button type="button" class="seg-btn" data-rec-type="one-to-many" aria-pressed="false">2. One-to-Many (Batch)</button>
        <button type="button" class="seg-btn" data-rec-type="many-to-one" aria-pressed="false">3. Many-to-One (Split)</button>
        <button type="button" class="seg-btn" data-rec-type="unmatched-fee" aria-pressed="false">4. Unmatched Bank Fee</button>
      </div>

      <div class="scene-status-panel" id="rec-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot ledger"></i> External bank statement lines</span>
        <span><i class="dot bu"></i> Internal Fusion AP / AR transactions</span>
        <span><i class="dot hold-dot"></i> Unmatched exception tray</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderFitGapSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="fg-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="fg-model" aria-label="Interactive three-dimensional Fit-Gap evaluation and upgrade exposure model">
        <div class="fallback" id="fg-fallback">
          <div class="fb-floor fb-bu"><span>FIT-GAP EVALUATION</span><strong>Requirement -> Standard Demo -> Fit / Config / Process / Gap</strong></div>
          <div class="visual-result" id="fg-fb-verdict">Standard Fit: delivered out-of-the-box.</div>
        </div>
        <div id="fg-labels" class="scene-labels" hidden>
          <div class="label label-neutral">Standard demo <b>Verified in pod</b></div>
          <div class="label label-bu">Standard Fit <b>Zero custom code</b></div>
          <div class="label label-ledger">Config / Process <b>Supported Cloud path</b></div>
          <div class="label label-legal">Upgrade exposure <b>Low risk</b></div>
        </div>
        <div class="scene-instruction" id="fg-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="segmented-controls" role="group" aria-label="Fit-gap outcomes">
        <button type="button" class="seg-btn" data-fg-case="standard-fit" aria-pressed="true">1. Standard Fit</button>
        <button type="button" class="seg-btn" data-fg-case="conditional-fit" aria-pressed="false">2. Conditional Fit (DFF / Redwood)</button>
        <button type="button" class="seg-btn" data-fg-case="process-change" aria-pressed="false">3. Process Adoption</button>
        <button type="button" class="seg-btn" data-fg-case="premature-custom" aria-pressed="false">4. Anti-pattern: Skip Demo</button>
      </div>

      <div class="scene-status-panel" id="fg-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot bu"></i> Standard Fit (clean upgrades)</span>
        <span><i class="dot ledger"></i> Supported Config / Process Adoption</span>
        <span><i class="dot hold-dot"></i> Premature customization debt</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderChangeRiskSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="cr-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="cr-model" aria-label="Interactive three-dimensional configuration dependency network and change impact hub">
        <div class="fallback" id="cr-fallback">
          <div class="fb-floor fb-legal"><span>CONFIGURATION CHANGE CORE</span><strong>Transactions · Security · OTBI Reports · Integrations / ESS</strong></div>
          <div class="visual-result" id="cr-fb-verdict">Medium impact change verified in nonproduction.</div>
        </div>
        <div id="cr-labels" class="scene-labels" hidden>
          <div class="label label-bu">Change gate <b>Ready (Tested)</b></div>
          <div class="label label-legal">Transactions <b>Impacted</b></div>
          <div class="label label-ledger">Reports &amp; OTBI <b>Regression needed</b></div>
          <div class="label label-neutral">Security &amp; Int <b>Isolated</b></div>
        </div>
        <div class="scene-instruction" id="cr-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="preset-strip" aria-label="Change impact presets">
        <span class="preset-label">Try change:</span>
        <button type="button" class="preset-btn" data-cr-preset="low">Low: Add Lookup value</button>
        <button type="button" class="preset-btn" data-cr-preset="medium">Medium: Invoice Tolerance (Tested)</button>
        <button type="button" class="preset-btn" data-cr-preset="untested">Skip Nonprod Testing</button>
        <button type="button" class="preset-btn" data-cr-preset="high">High: Alter Deployed COA</button>
      </div>

      <div class="scene-controls-grid cols-2">
        <div class="scene-field">
          <label for="cr-scope">Proposed setup change scope</label>
          <select id="cr-scope">
            <option value="low-lookup">Low risk: Additive Lookup value</option>
            <option value="medium-tolerance" ${DEFAULT_CHANGE_RISK_STATE.scope === 'medium-tolerance' ? 'selected' : ''}>Medium risk: Payables Invoice Tolerance update</option>
            <option value="high-coa-ledger">High structural risk: Modify deployed COA / Ledger</option>
          </select>
        </div>
        <div class="scene-field">
          <label class="check-label" for="cr-tested" style="margin-top:26px">
            <input id="cr-tested" type="checkbox" ${DEFAULT_CHANGE_RISK_STATE.nonprodTested ? 'checked' : ''} />
            <span>Nonproduction SIT/UAT regression &amp; FSM rollback verified</span>
          </label>
        </div>
      </div>

      <div class="scene-status-panel" id="cr-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot bu"></i> Safe / isolated satellites</span>
        <span><i class="dot legal"></i> Impacted (requires regression)</span>
        <span><i class="dot hold-dot"></i> Blocked / high structural risk</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderWorkforceStructuresSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="wf-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="wf-model" aria-label="Interactive three-dimensional HCM Workforce Structures and Position Synchronization model">
        <div class="fallback" id="wf-fallback">
          <div class="fb-floor fb-bu"><span>WORKFORCE STRUCTURES</span><strong>Location · Department · Job · Grade -> Position -> Worker</strong></div>
          <div class="visual-result" id="wf-fb-verdict">Position Synchronization active for Anika Sharma.</div>
        </div>
        <div id="wf-labels" class="scene-labels" hidden>
          <div class="label label-bu">Structures <b>Procurement · Bengaluru Plant</b></div>
          <div class="label label-ledger">Job &amp; grade <b>Buyer (G5)</b></div>
          <div class="label label-legal">Position sync <b>BUY-01 (inherits)</b></div>
          <div class="label label-neutral">Assignment <b>Anika Sharma</b></div>
        </div>
        <div class="scene-instruction" id="wf-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="preset-strip" aria-label="Workforce structure presets">
        <span class="preset-label">Try scenario:</span>
        <button type="button" class="preset-btn" data-wf-preset="pos-anika">Position Sync (Anika, BUY-01)</button>
        <button type="button" class="preset-btn" data-wf-preset="job-ravi">Job-Based Mode (Ravi, Accountant)</button>
        <button type="button" class="preset-btn" data-wf-preset="pos-maya">Position Sync + Override (Maya)</button>
      </div>

      <div class="scene-controls-grid">
        <div class="scene-field">
          <label for="wf-mode">Workforce management model</label>
          <select id="wf-mode">
            <option value="position-sync" ${DEFAULT_WORKFORCE_STATE.mode === 'position-sync' ? 'selected' : ''}>Position Synchronization enabled</option>
            <option value="job-based">Job-based (no fixed position seats)</option>
          </select>
        </div>
        <div class="scene-field">
          <label for="wf-worker">Illustrative worker</label>
          <select id="wf-worker">
            <option value="anika" selected>Anika Sharma (Buyer · Procurement)</option>
            <option value="ravi">Ravi Menon (Accountant · Finance)</option>
            <option value="maya">Maya Iyer (HR Specialist · HR)</option>
          </select>
        </div>
        <div class="scene-field">
          <label class="check-label" for="wf-override" style="margin-top:26px">
            <input id="wf-override" type="checkbox" />
            <span>Allow assignment-level override</span>
          </label>
        </div>
      </div>

      <div class="scene-status-panel" id="wf-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot bu"></i> Department &amp; worker assignment</span>
        <span><i class="dot ledger"></i> Job blueprint</span>
        <span><i class="dot legal"></i> Position synchronization seat &amp; grade</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderLegalEmployerPsuSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="psu-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="psu-model" aria-label="Interactive three-dimensional Legal Employer, Payroll Statutory Unit, and Tax Reporting Unit pyramid">
        <div class="fallback" id="psu-fallback">
          <div class="fb-floor fb-ledger"><span>PAYROLL STATUTORY UNIT (PSU)</span><strong>Cedar India PSU (Highest payroll balance boundary)</strong></div>
          <div class="fb-link"></div>
          <div class="fb-floor fb-legal"><span>LEGAL EMPLOYERS</span><strong>Cedar India LE · Cedar Exports LE</strong></div>
          <div class="fb-link"></div>
          <div class="fb-floor fb-bu"><span>TAX REPORTING UNITS (TRU)</span><strong>Bengaluru TRU · Mumbai TRU</strong></div>
          <div class="visual-result" id="psu-fb-verdict">Grouped design active.</div>
        </div>
        <div id="psu-labels" class="scene-labels" hidden>
          <div class="label label-ledger">Payroll Statutory Unit <b>Cedar India PSU</b></div>
          <div class="label label-legal">Legal Employer <b>Cedar India + Exports</b></div>
          <div class="label label-bu">Tax Reporting Units <b>Bengaluru TRU</b></div>
          <div class="label label-neutral">Balance boundary <b>Aggregates at PSU</b></div>
        </div>
        <div class="scene-instruction" id="psu-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="segmented-controls" role="group" aria-label="Legal Employer and PSU designs">
        <button type="button" class="seg-btn" data-psu-scenario="combined-1to1" aria-pressed="false">1. Combined 1:1 (LE = PSU)</button>
        <button type="button" class="seg-btn" data-psu-scenario="multi-le-one-psu" aria-pressed="true">2. Multi-LE under 1 PSU</button>
        <button type="button" class="seg-btn" data-psu-scenario="multi-tru" aria-pressed="false">3. Regional Multi-TRU</button>
        <button type="button" class="seg-btn" data-psu-scenario="invalid-two-psus" aria-pressed="false">4. Rule Check: 1 LE in 2 PSUs</button>
      </div>

      <div class="scene-status-panel" id="psu-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot ledger"></i> Payroll Statutory Unit (PSU)</span>
        <span><i class="dot legal"></i> Legal Employer (Work Relationships)</span>
        <span><i class="dot bu"></i> Tax Reporting Unit (TRU)</span>
        <span><i class="dot hold-dot"></i> Cardinality violation</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderLdgSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="ldg-hcm-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="ldg-hcm-model" aria-label="Interactive three-dimensional Legislative Data Group country payroll partitioner">
        <div class="fallback" id="ldg-hcm-fallback">
          <div class="fb-floor fb-legal"><span>INDIA LDG (INR)</span><strong>PF · TDS · IN Cost Allocation Flexfield</strong></div>
          <div class="fb-floor fb-ledger"><span>UK LDG (GBP)</span><strong>PAYE · National Insurance · UK Cost Allocation Flexfield</strong></div>
          <div class="visual-result" id="ldg-hcm-fb-verdict">India Legislative Data Group active.</div>
        </div>
        <div id="ldg-hcm-labels" class="scene-labels" hidden>
          <div class="label label-legal">India LDG (INR) <b>PF · TDS · IN Costing</b></div>
          <div class="label label-ledger">UK LDG (GBP) <b>PAYE · NI · UK Costing</b></div>
          <div class="label label-neutral">Strict partition <b>Country boundary</b></div>
          <div class="label label-bu">Active context <b>India (INR)</b></div>
        </div>
        <div class="scene-instruction" id="ldg-hcm-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="segmented-controls" role="group" aria-label="Legislative data group contexts">
        <button type="button" class="seg-btn" data-ldg-hcm-scenario="india-ldg" aria-pressed="true">1. India LDG (INR · PF/TDS)</button>
        <button type="button" class="seg-btn" data-ldg-hcm-scenario="uk-ldg" aria-pressed="false">2. UK LDG (GBP · PAYE/NI)</button>
        <button type="button" class="seg-btn" data-ldg-hcm-scenario="cross-ldg-error" aria-pressed="false">3. Cross-LDG Element Conflict</button>
      </div>

      <div class="scene-status-panel" id="ldg-hcm-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot legal"></i> India LDG (INR)</span>
        <span><i class="dot ledger"></i> UK LDG (GBP)</span>
        <span><i class="dot hold-dot"></i> Cross-LDG boundary block</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

function renderPayrollFlowSceneMarkup(lesson: CompleteLessonContent): string {
  return `
  <section id="model-stage" class="model-section">
    <div class="model-wrap">
      <div class="model-head">
        <div>
          <span class="eyebrow">${esc(lesson.sceneEyebrow)}</span>
          <h2>${esc(lesson.sceneHeading)}</h2>
        </div>
        <button id="pf-reset" class="quiet" type="button">Reset view</button>
      </div>
      <div class="model" id="pf-model" aria-label="Interactive three-dimensional Payroll Flow checklist, prepayments lock, and rollback model">
        <div class="fallback" id="pf-fallback">
          <div class="fb-floor fb-bu"><span>PAYROLL CYCLE FLOW</span><strong>Inputs -> Calculate Payroll -> Review -> Prepayments (Lock) -> EFT &amp; GL</strong></div>
          <div class="visual-result" id="pf-fb-verdict">Payroll cycle complete.</div>
        </div>
        <div id="pf-labels" class="scene-labels" hidden>
          <div class="label label-ledger">Calculate Payroll <b>Gross-to-Net</b></div>
          <div class="label label-neutral">Checklist audit <b>Gross-to-Net report</b></div>
          <div class="label label-legal">Prepayments lock <b>Results locked</b></div>
          <div class="label label-bu">EFT &amp; Costing <b>Bank &amp; GL</b></div>
        </div>
        <div class="scene-instruction" id="pf-instruction">Drag to orbit 360° &amp; tilt · Arrows rotate · R resets</div>
      </div>

      <div class="segmented-controls" role="group" aria-label="Payroll flow scenarios">
        <button type="button" class="seg-btn" data-pf-scenario="clean-cycle" aria-pressed="true">1. Clean Payroll Cycle</button>
        <button type="button" class="seg-btn" data-pf-scenario="calc-error-retry" aria-pressed="false">2. Error Before Prepayments (Retry)</button>
        <button type="button" class="seg-btn" data-pf-scenario="rollback-blocked" aria-pressed="false">3. Post-Prepayments Lock (Rollback Order)</button>
      </div>

      <div class="model-control">
        <div class="control-title">
          <label for="pf-progress">Scrub payroll flow progress</label>
          <output id="pf-progress-val">${DEFAULT_PAYROLL_FLOW_STATE.stageProgress}%</output>
        </div>
        <input type="range" id="pf-progress" min="0" max="100" value="${DEFAULT_PAYROLL_FLOW_STATE.stageProgress}" />
        <div class="range-label"><span>Inputs</span><span>Calculate</span><span>Review</span><span>Prepayments</span><span>EFT &amp; GL</span></div>
      </div>

      <div class="scene-status-panel" id="pf-status-box" aria-live="polite"></div>

      <div class="model-notes">
        <span><i class="dot ledger"></i> Calculate Payroll</span>
        <span><i class="dot legal"></i> Calculate Prepayments (locks results)</span>
        <span><i class="dot bu"></i> EFT Payments &amp; GL Costing</span>
        <span><i class="dot hold-dot"></i> Error / Lock block</span>
      </div>
      <p class="figure-note">${esc(lesson.sceneNote)}</p>
    </div>
  </section>`;
}

export function renderCompleteLessonHtml(
  topic: EnrichedTopic,
  lesson: CompleteLessonContent
): string {
  const sceneMarkupById: Record<string, () => string> = {
    'legal-entities': () => renderLegalEntitiesSceneMarkup(lesson),
    'business-units': () => renderBusinessUnitsSceneMarkup(lesson),
    ledgers: () => renderLedgersSceneMarkup(lesson),
    'chart-accounts': () => renderCoaSceneMarkup(lesson),
    'reference-sets': () => renderReferenceSetsSceneMarkup(lesson),
    intercompany: () => renderBalancingSegmentsSceneMarkup(lesson),
    'fit-gap': () => renderFitGapSceneMarkup(lesson),
    'change-risk': () => renderChangeRiskSceneMarkup(lesson),
    journals: () => renderJournalsSceneMarkup(lesson),
    'ap-process': () => renderApProcessSceneMarkup(lesson),
    'invoice-tolerance': () => renderInvoiceSceneMarkup(lesson),
    reconciliation: () => renderReconSceneMarkup(lesson),
    p2p: () => renderP2pSceneMarkup(lesson),
    'hcm-structures': () => renderWorkforceStructuresSceneMarkup(lesson),
    'legal-employer': () => renderLegalEmployerPsuSceneMarkup(lesson),
    employment: () => renderHcmSceneMarkup(lesson),
    ldg: () => renderLdgSceneMarkup(lesson),
    'payroll-flow': () => renderPayrollFlowSceneMarkup(lesson)
  };
  const sceneMarkup = (sceneMarkupById[lesson.sceneId] ?? (() => renderHcmSceneMarkup(lesson)))();

  const purposeHtml = lesson.businessPurpose.map(p => `<p>${esc(p)}</p>`).join('');
  const conceptsHtml = lesson.keyConcepts
    .map(
      c => `
    <div>
      ${c.tone && c.tone !== 'neutral' ? `<span class="dot ${esc(c.tone)}"></span>` : ''}
      <h3>${esc(c.term)}</h3>
      <p>${esc(c.definition)}</p>
    </div>`
    )
    .join('');

  const setupHtml = lesson.setupSteps
    .map(
      s => `
    <li class="setup-step">
      <div class="setup-step-head">
        <span class="setup-phase">${esc(s.phase)}</span>
        <span class="setup-nav">${esc(s.navigation)}</span>
      </div>
      <h3>${esc(s.taskName)}</h3>
      <p>${esc(s.detail)}</p>
      ${s.prerequisite ? `<p class="setup-prereq"><strong>Prerequisite:</strong> ${esc(s.prerequisite)}</p>` : ''}
    </li>`
    )
    .join('');

  const discoveryHtml = lesson.discoveryPrompts
    .map(
      d => `
    <div class="discovery-item">
      <h3>"${esc(d.question)}"</h3>
      <p>${esc(d.businessExplanation)}</p>
    </div>`
    )
    .join('');

  const fitGapRows = lesson.fitGapOptions
    .map(
      f => `
    <tr>
      <td><strong>${esc(f.option)}</strong></td>
      <td>${esc(f.fitClassification)}</td>
      <td>${esc(f.assumptions)}</td>
      <td>${esc(f.evidenceNeeded)}</td>
    </tr>`
    )
    .join('');

  const testRows = lesson.testCases
    .map(
      tc => `
    <tr>
      <td><strong>${esc(tc.category)}</strong></td>
      <td>${esc(tc.scenario)}</td>
      <td>${esc(tc.expectedOutcome)}</td>
    </tr>`
    )
    .join('');

  const sourcesHtml = lesson.sources
    .map(
      src => `
    <li>
      <a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.title)}</a>
      <span class="source-meta">${esc(src.release)}${src.note ? ` · ${esc(src.note)}` : ''}</span>
    </li>`
    )
    .join('');

  return `
  <section class="intro">
    <p class="overline">${esc(lesson.overline)}</p>
    <h1>${esc(topic.title)}<span>.</span></h1>
    <p class="lead">${esc(lesson.lead)}</p>
    <div class="meta"><span>Verified interactive 3D lesson</span><span>${esc(lesson.illustrativeCompany)}</span></div>
  </section>

  ${sceneMarkup}

  <article class="article">
    <section class="chapter" id="purpose">
      <p class="overline">1 · BUSINESS PURPOSE AND PROCESS</p>
      <h2>Why this structure matters.</h2>
      ${purposeHtml}
    </section>

    <section class="chapter" id="concepts">
      <p class="overline">2 · KEY CONCEPTS AND RELATIONSHIPS</p>
      <h2>Core building blocks.</h2>
      <div class="definitions cols-2">${conceptsHtml}</div>
    </section>

    <section class="chapter" id="setup">
      <p class="overline">3 · SETUP SEQUENCE AND DEPENDENCIES</p>
      <h2>When and how to configure it.</h2>
      <p>${esc(lesson.setupTiming)}</p>
      <ol class="setup-list">${setupHtml}</ol>
    </section>

    <section class="chapter" id="example">
      <p class="overline">4 · ILLUSTRATIVE BUSINESS EXAMPLE</p>
      <h2>${esc(lesson.businessExample.title)}</h2>
      <p>${esc(lesson.businessExample.context)}</p>
      <ul>
        ${lesson.businessExample.walkthrough.map(w => `<li>${esc(w)}</li>`).join('')}
      </ul>
      <p class="figure-note" style="text-align:left;padding:8px 0 0">${esc(lesson.businessExample.note)}</p>
    </section>

    <section class="chapter" id="discovery">
      <p class="overline">5 · CLIENT WORKSHOPS</p>
      <h2>Questions to ask in business language.</h2>
      <div class="discovery-list">${discoveryHtml}</div>
    </section>

    <section class="chapter" id="fit-gap">
      <p class="overline">6 · FIT-GAP ANALYSIS</p>
      <h2>Options, assumptions, and required evidence.</h2>
      <div class="table-scroll">
        <table class="structured-table">
          <thead>
            <tr><th>Design option</th><th>Classification</th><th>Key assumptions</th><th>Evidence to confirm</th></tr>
          </thead>
          <tbody>${fitGapRows}</tbody>
        </table>
      </div>
    </section>

    <section class="chapter" id="risk">
      <p class="overline">7 · CHANGE IMPACT AND RECOVERY</p>
      <h2>Downstream risk, approvals, and rollback.</h2>
      <ul>
        ${lesson.changeImpact.downstreamRisk.map(r => `<li>${esc(r)}</li>`).join('')}
      </ul>
      <div class="definitions cols-2">
        <div>
          <h3>Approval gate</h3>
          <p>${esc(lesson.changeImpact.approvals)}</p>
        </div>
        <div>
          <h3>Rollback and recovery</h3>
          <p>${esc(lesson.changeImpact.rollbackOrRecovery)}</p>
        </div>
      </div>
    </section>

    <section class="chapter" id="testing">
      <p class="overline">8 · VERIFICATION CHECKLIST</p>
      <h2>Positive, negative, boundary, and regression tests.</h2>
      <div class="table-scroll">
        <table class="structured-table">
          <thead>
            <tr><th>Test type</th><th>Scenario</th><th>Expected outcome</th></tr>
          </thead>
          <tbody>${testRows}</tbody>
        </table>
      </div>
    </section>

    <section class="references" id="sources">
      <h2>Official Oracle sources and limitations.</h2>
      <ul class="source-list">${sourcesHtml}</ul>
      <h3>Scope and validation notes</h3>
      <ul>
        ${lesson.limitations.map(lim => `<li>${esc(lim)}</li>`).join('')}
      </ul>
      <p>Educational guidance only. Validate exact navigation, local legislation, enabled offerings, and client requirements in a nonproduction instance before production cutover.</p>
    </section>
  </article>`;
}

function renderFlowWidget(nodes: string[]): string {
  return `
  <div class="visual" id="visual">
    <h3>Explore the relationship</h3>
    <div class="flow-row">
      ${nodes
        .map((n, i) => `${i ? '<div class="flow-connector" aria-hidden="true">→</div>' : ''}<div class="flow-node">${esc(n)}</div>`)
        .join('')}
    </div>
    <button class="action" id="animate-flow" type="button">Walk through</button>
    <p id="flow-status" class="visual-caption" aria-live="polite">Conceptual model. Select Walk through to highlight each stage.</p>
  </div>`;
}

function renderWorkforceWidget(): string {
  return `
  <div class="visual" id="visual">
    <h3>Explore a worker assignment</h3>
    <p class="visual-caption">Illustrative Cedar Manufacturing workforce. Select a worker to see the associated employment context.</p>
    <label for="worker" class="control-title">Worker</label>
    <select id="worker">
      <option value="0">Anika, buyer</option>
      <option value="1">Ravi, accountant</option>
      <option value="2">Maya, HR specialist</option>
    </select>
    <div class="flow-row">
      <div class="flow-node active">Legal employer<br><b>Cedar Ltd</b></div>
      <div class="flow-connector">→</div>
      <div class="flow-node">Department<br><b id="wf-dept">Procurement</b></div>
      <div class="flow-connector">→</div>
      <div class="flow-node">Job<br><b id="wf-job">Buyer</b></div>
      <div class="flow-connector">→</div>
      <div class="flow-node">Position<br><b id="wf-pos">Buyer 01</b></div>
    </div>
    <div class="visual-result" id="wf-info" aria-live="polite">Anika belongs to the Procurement department, with the job Buyer and illustrative position Buyer 01.</div>
    <p class="visual-caption">Illustrative associations, not a mandatory organizational hierarchy. Actual assignments depend on the employment and position management design.</p>
  </div>`;
}

export function renderDraftLessonHtml(topic: EnrichedTopic, lesson: DraftLessonContent): string {
  const visualHtml =
    lesson.visual === 'workforce'
      ? renderWorkforceWidget()
      : lesson.flow
        ? renderFlowWidget(lesson.flow)
        : '';

  return `
  <div class="lesson-content">
    <p class="overline">${esc(topic.module.name)} · ${esc(topic.submodule.name)}</p>
    <h1>${esc(topic.title)}</h1>
    <span class="lesson-status-note draft">Baseline draft · Topic-specific 3D visual planned</span>
    <p class="lead">${esc(lesson.intro)}</p>
    <section>
      <h2 id="concept">How it works</h2>
      <p>${esc(lesson.concept)}</p>
      ${visualHtml}
    </section>
    <section>
      <h2 id="setup">Implementation decisions</h2>
      <p>Use this sequence as a workshop and design checklist. Confirm the exact tasks in the applicable release.</p>
      <ol>${lesson.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    </section>
    <section class="fit-case">
      <h2 id="workshop">Client workshop</h2>
      <p><strong>Question to ask:</strong> ${esc(lesson.ask)}</p>
      <p><strong>Fit-gap approach:</strong> Confirm the requirement, compare available standard options, demonstrate the scenario, and record any unresolved gap.</p>
    </section>
    <section>
      <h2 id="risk">Impact and risk assessment</h2>
      <p>${esc(lesson.risk)}</p>
      <h2 id="test">Test before production</h2>
      <p>${esc(lesson.test)}</p>
    </section>
    <section class="lesson-source">
      <h2 id="source">Official reference</h2>
      <a target="_blank" rel="noopener" href="${esc(lesson.source)}">Oracle documentation for ${esc(topic.title)}</a>
      <p>Baseline draft retained from the initial FusionLab prototype. Validate release, localization, enabled offerings and client-specific design.</p>
    </section>
  </div>`;
}

export function bindDraftInteractions(root: HTMLElement): () => void {
  const cleanups: Array<() => void> = [];
  let runToken = 0;

  const flowBtn = root.querySelector<HTMLButtonElement>('#animate-flow');
  if (flowBtn) {
    const onRun = async () => {
      const id = ++runToken;
      const nodes = Array.from(root.querySelectorAll<HTMLElement>('.flow-node'));
      const status = root.querySelector<HTMLElement>('#flow-status');
      nodes.forEach(n => n.classList.remove('active'));
      flowBtn.disabled = true;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      for (let i = 0; i < nodes.length; i++) {
        if (id !== runToken) return;
        nodes.forEach((n, j) => n.classList.toggle('active', i === j));
        if (status) status.textContent = `Focus: ${nodes[i].textContent}.`;
        await new Promise(resolve => setTimeout(resolve, reduced ? 0 : 700));
      }
      if (id === runToken) {
        flowBtn.disabled = false;
        if (status) status.textContent = 'Walkthrough complete.';
      }
    };
    flowBtn.addEventListener('click', onRun);
    cleanups.push(() => {
      runToken++;
      flowBtn.removeEventListener('click', onRun);
    });
  }

  const workerSelect = root.querySelector<HTMLSelectElement>('#worker');
  if (workerSelect) {
    const data = [
      ['Anika', 'Procurement', 'Buyer', 'Buyer 01'],
      ['Ravi', 'Finance', 'Accountant', 'Accountant 02'],
      ['Maya', 'Human Resources', 'HR Specialist', 'HR Specialist 01']
    ];
    const onChange = () => {
      const row = data[Number(workerSelect.value)] ?? data[0];
      const dept = root.querySelector<HTMLElement>('#wf-dept');
      const job = root.querySelector<HTMLElement>('#wf-job');
      const pos = root.querySelector<HTMLElement>('#wf-pos');
      const info = root.querySelector<HTMLElement>('#wf-info');
      if (dept) dept.textContent = row[1];
      if (job) job.textContent = row[2];
      if (pos) pos.textContent = row[3];
      if (info) {
        info.textContent = `${row[0]} belongs to ${row[1]}, with the job ${row[2]} and illustrative position ${row[3]}.`;
      }
    };
    workerSelect.addEventListener('change', onChange);
    cleanups.push(() => workerSelect.removeEventListener('change', onChange));
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}

export function renderPlannedTopicHtml(topic: EnrichedTopic): string {
  const siblings = topic.submodule.topics.filter(t => t.id !== topic.id);
  const relatedHtml = siblings
    .map(
      t => `
    <button class="module-list-item" data-route="lesson=${esc(t.id)}" type="button">
      <span>
        <b>${esc(t.title)}</b>
        <small>${esc(statusLabelFor(t.status))}</small>
      </span>
      <em>${t.status === 'planned' ? 'Outline' : 'Open'}</em>
    </button>`
    )
    .join('');

  return `
  <div class="lesson-content">
    <p class="overline">${esc(topic.module.name)} · ${esc(topic.submodule.name)}</p>
    <h1>${esc(topic.title)}</h1>
    <span class="lesson-status-note planned">Planned topic</span>
    <p class="lead">This topic is part of the verified FusionLab curriculum outline, but its source-checked functional article and dedicated interactive 3D visual are not published yet.</p>
    ${
      siblings.length
        ? `<section><h2 id="related">Related topics in ${esc(topic.submodule.name)}</h2><div class="intro-list">${relatedHtml}</div></section>`
        : ''
    }
    <section class="lesson-source">
      <h2 id="source">Official Oracle documentation</h2>
      <a target="_blank" rel="noopener" href="${esc(topic.pillar.docUrl)}">${esc(topic.pillar.docTitle)} documentation library</a>
    </section>
  </div>`;
}
