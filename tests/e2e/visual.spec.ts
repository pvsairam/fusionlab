import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'test-results', 'visual-review');

test.describe('Deterministic 3D scene screenshot verification', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  });

  test('captures deterministic frames for all 19 interactive 3D scenes', async ({
    page
  }, testInfo) => {
    test.setTimeout(150_000);
    const tag = testInfo.project.name;

    // 1. Enterprise model (preserved reference)
    await page.goto('/#lesson=enterprise-model');
    await expect(page.locator('#model canvas')).toBeVisible({ timeout: 10_000 });
    await page.evaluate(() => window.__fusionlabScene?.setState?.({ explode: 65, angle: -0.53 }));
    await page.waitForTimeout(250);
    await page.locator('.model-wrap').screenshot({
      path: path.join(SCREENSHOT_DIR, `${tag}-01-enterprise.png`)
    });

    // 2. Chart of Accounts (valid vs blocked CVR)
    await page.goto('/#lesson=chart-accounts');
    await expect(page.locator('#coa-model canvas')).toBeVisible({ timeout: 10_000 });
    await page.evaluate(() =>
      window.__fusionlabScene?.setState?.({
        company: '01',
        costCenter: '210',
        account: '6100',
        assembly: 85
      })
    );
    await page.waitForTimeout(250);
    await page.locator('.model-wrap').screenshot({
      path: path.join(SCREENSHOT_DIR, `${tag}-02-coa-valid.png`)
    });

    await page.evaluate(() =>
      window.__fusionlabScene?.setState?.({
        company: '01',
        costCenter: '210',
        account: '6100',
        assembly: 85,
        angle: Math.PI / 2
      })
    );
    await page.waitForTimeout(250);
    await page.locator('.model-wrap').screenshot({
      path: path.join(SCREENSHOT_DIR, `${tag}-02c-coa-rotated90.png`)
    });

    await page.evaluate(() =>
      window.__fusionlabScene?.setState?.({
        company: '01',
        costCenter: '000',
        account: '6100',
        assembly: 85,
        angle: 0
      })
    );
    await page.waitForTimeout(250);
    await page.locator('.model-wrap').screenshot({
      path: path.join(SCREENSHOT_DIR, `${tag}-02b-coa-blocked.png`)
    });

    // 3. Invoice Matching (hold vs passed)
    await page.goto('/#lesson=invoice-tolerance');
    await expect(page.locator('#inv-model canvas')).toBeVisible({ timeout: 10_000 });
    await page.evaluate(() =>
      window.__fusionlabScene?.setState?.({
        matchLevel: '3-way',
        receiptQty: 96,
        invoiceQty: 108,
        orderedTolerancePct: 5
      })
    );
    await page.waitForTimeout(250);
    await page.locator('.model-wrap').screenshot({
      path: path.join(SCREENSHOT_DIR, `${tag}-03-invoice-hold.png`)
    });

    await page.evaluate(() =>
      window.__fusionlabScene?.setState?.({
        matchLevel: '3-way',
        receiptQty: 100,
        invoiceQty: 103,
        orderedTolerancePct: 5
      })
    );
    await page.waitForTimeout(250);
    await page.locator('.model-wrap').screenshot({
      path: path.join(SCREENSHOT_DIR, `${tag}-03b-invoice-pass.png`)
    });

    // 4. HCM Employment (Change Assignment + Secondary Assignment)
    await page.goto('/#lesson=employment');
    await expect(page.locator('#hcm-model canvas')).toBeVisible({ timeout: 10_000 });
    await page.evaluate(() =>
      window.__fusionlabScene?.setState?.({
        model: 'multiple',
        scenario: 'change-assignment',
        explode: 55
      })
    );
    await page.waitForTimeout(250);
    await page.locator('.model-wrap').screenshot({
      path: path.join(SCREENSHOT_DIR, `${tag}-04-hcm-change.png`)
    });

    await page.evaluate(() =>
      window.__fusionlabScene?.setState?.({
        model: 'multiple',
        scenario: 'secondary-assignment',
        explode: 55
      })
    );
    await page.waitForTimeout(250);
    await page.locator('.model-wrap').screenshot({
      path: path.join(SCREENSHOT_DIR, `${tag}-04b-hcm-secondary.png`)
    });

    // 5. Enterprise Structures Batch 1 scenes
    const batch1 = [
      { hash: '#lesson=legal-entities', holder: '#le-model', file: '05-legal-entities.png' },
      { hash: '#lesson=business-units', holder: '#bu-model', file: '06-business-units.png' },
      { hash: '#lesson=ledgers', holder: '#ldg-model', file: '07-ledgers.png' },
      { hash: '#lesson=reference-sets', holder: '#rds-model', file: '08-reference-sets.png' },
      { hash: '#lesson=intercompany', holder: '#ic-model', file: '09-balancing-segments.png' }
    ];
    for (const item of batch1) {
      await page.goto(`/${item.hash}`);
      await expect(page.locator(`${item.holder} canvas`)).toBeVisible({ timeout: 10_000 });
      await page.waitForTimeout(220);
      await page.locator('.model-wrap').screenshot({
        path: path.join(SCREENSHOT_DIR, `${tag}-${item.file}`)
      });
    }

    // 6. Batch 2 scenes (Journals, AP Process, P2P, Bank Recon, Fit-Gap, Change Risk)
    const batch2 = [
      { hash: '#lesson=journals', holder: '#jrn-model', file: '10-journals.png' },
      { hash: '#lesson=ap-process', holder: '#ap-model', file: '11-ap-process.png' },
      { hash: '#lesson=p2p', holder: '#p2p-model', file: '12-p2p.png' },
      { hash: '#lesson=reconciliation', holder: '#rec-model', file: '13-reconciliation.png' },
      { hash: '#lesson=fit-gap', holder: '#fg-model', file: '14-fit-gap.png' },
      { hash: '#lesson=change-risk', holder: '#cr-model', file: '15-change-risk.png' }
    ];
    for (const item of batch2) {
      await page.goto(`/${item.hash}`);
      await expect(page.locator(`${item.holder} canvas`)).toBeVisible({ timeout: 10_000 });
      await page.waitForTimeout(220);
      await page.locator('.model-wrap').screenshot({
        path: path.join(SCREENSHOT_DIR, `${tag}-${item.file}`)
      });
    }

    // 7. Batch 3 HCM & Payroll scenes
    const batch3 = [
      { hash: '#lesson=hcm-structures', holder: '#wf-model', file: '16-workforce-structures.png' },
      { hash: '#lesson=legal-employer', holder: '#psu-model', file: '17-legal-employer-psu.png' },
      { hash: '#lesson=ldg', holder: '#ldg-hcm-model', file: '18-ldg.png' },
      { hash: '#lesson=payroll-flow', holder: '#pf-model', file: '19-payroll-flow.png' }
    ];
    for (const item of batch3) {
      await page.goto(`/${item.hash}`);
      await expect(page.locator(`${item.holder} canvas`)).toBeVisible({ timeout: 10_000 });
      await page.waitForTimeout(220);
      await page.locator('.model-wrap').screenshot({
        path: path.join(SCREENSHOT_DIR, `${tag}-${item.file}`)
      });
    }

    // Confirm every captured file exists and is non-empty
    const files = fs.readdirSync(SCREENSHOT_DIR).filter(f => f.startsWith(`${tag}-`));
    expect(files.length).toBeGreaterThanOrEqual(23);
    for (const f of files) {
      expect(fs.statSync(path.join(SCREENSHOT_DIR, f)).size).toBeGreaterThan(8_000);
    }
  });
});
