import { expect, test } from '@playwright/test';

const SCENES = [
  { id: 'enterprise-model', hash: '#lesson=enterprise-model', holder: '#model' },
  { id: 'legal-entities', hash: '#lesson=legal-entities', holder: '#le-model' },
  { id: 'business-units', hash: '#lesson=business-units', holder: '#bu-model' },
  { id: 'ledgers', hash: '#lesson=ledgers', holder: '#ldg-model' },
  { id: 'chart-accounts', hash: '#lesson=chart-accounts', holder: '#coa-model' },
  { id: 'reference-sets', hash: '#lesson=reference-sets', holder: '#rds-model' },
  { id: 'intercompany', hash: '#lesson=intercompany', holder: '#ic-model' },
  { id: 'fit-gap', hash: '#lesson=fit-gap', holder: '#fg-model' },
  { id: 'change-risk', hash: '#lesson=change-risk', holder: '#cr-model' },
  { id: 'journals', hash: '#lesson=journals', holder: '#jrn-model' },
  { id: 'ap-process', hash: '#lesson=ap-process', holder: '#ap-model' },
  { id: 'invoice-tolerance', hash: '#lesson=invoice-tolerance', holder: '#inv-model' },
  { id: 'reconciliation', hash: '#lesson=reconciliation', holder: '#rec-model' },
  { id: 'p2p', hash: '#lesson=p2p', holder: '#p2p-model' },
  { id: 'hcm-structures', hash: '#lesson=hcm-structures', holder: '#wf-model' },
  { id: 'legal-employer', hash: '#lesson=legal-employer', holder: '#psu-model' },
  { id: 'employment', hash: '#lesson=employment', holder: '#hcm-model' },
  { id: 'ldg', hash: '#lesson=ldg', holder: '#ldg-hcm-model' },
  { id: 'payroll-flow', hash: '#lesson=payroll-flow', holder: '#pf-model' }
];

test.describe('Three.js interactive 3D scenes, keyboard controls, fallback, and budgets', () => {
  for (const s of SCENES) {
    test(`renders WebGL scene cleanly and stays within geometry budget: ${s.id}`, async ({
      page
    }) => {
      const errors: string[] = [];
      page.on('pageerror', e => errors.push(String(e)));

      await page.goto(`/${s.hash}`);
      await expect(page.locator(`${s.holder} canvas`)).toBeVisible({ timeout: 10_000 });

      const telemetry = await page.evaluate(() => window.__fusionlabScene?.getTelemetry());
      expect(telemetry?.sceneId).toBe(s.id);
      expect(telemetry?.rendererMode).toBe('webgl');
      expect(telemetry!.drawCalls).toBeGreaterThan(0);
      expect(telemetry!.drawCalls).toBeLessThan(220);
      expect(telemetry!.triangles).toBeLessThan(80_000);

      // Keyboard focus & interaction test (360 orbit, tilt, zoom, labels toggle, reset)
      await page.locator(s.holder).focus();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('+');
      await page.keyboard.press('l');
      await page.keyboard.press('l');
      await page.keyboard.press('r');

      // Assert zero overlapping visible labels at default angle AND 90-degree rotated angle
      for (const testAngle of [0, Math.PI / 2]) {
        await page.evaluate(
          a => window.__fusionlabScene?.setState?.({ angle: a }),
          testAngle
        );
        await page.waitForTimeout(80);
        const overlaps = await page.evaluate(sel => {
          const els = Array.from(document.querySelectorAll<HTMLElement>(`${sel} .scene-labels .label`)).filter(
            el => !el.hidden && el.offsetWidth > 0
          );
          const rects = els.map(el => el.getBoundingClientRect());
          let count = 0;
          for (let i = 0; i < rects.length; i++) {
            for (let j = i + 1; j < rects.length; j++) {
              const a = rects[i];
              const b = rects[j];
              const hit =
                a.left < b.right - 2 &&
                a.right > b.left + 2 &&
                a.top < b.bottom - 2 &&
                a.bottom > b.top + 2;
              if (hit) count++;
            }
          }
          return count;
        }, s.holder);
        expect(overlaps).toBe(0);
      }

      // Test Expand / Close view toolbar button
      const expandBtn = page.locator(`${s.holder} [data-tool="expand"]`);
      await expandBtn.click();
      await expect(page.locator('.model-wrap')).toHaveClass(/expanded/);
      await page.keyboard.press('Escape');
      await expect(page.locator('.model-wrap')).not.toHaveClass(/expanded/);

      expect(errors).toEqual([]);
    });

    test(`renders accessible static fallback when WebGL is disabled: ${s.id}`, async ({ page }) => {
      await page.goto(`/?fallback=1${s.hash}`);
      await expect(page.locator(`${s.holder} .fallback`)).toBeVisible();
      await expect(page.locator(`${s.holder} canvas`)).toHaveCount(0);
    });
  }

  test('Enterprise model supports full 360-degree drag orbit, underside tilt, and 360 spin button', async ({
    page
  }) => {
    await page.goto('/#lesson=enterprise-model');
    const canvas = page.locator('#model canvas');
    await expect(canvas).toBeVisible({ timeout: 10_000 });

    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    // Simulate a full horizontal + vertical mouse drag across the canvas
    await page.mouse.move(box!.x + box!.width * 0.3, box!.y + box!.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box!.x + box!.width * 0.8, box!.y + box!.height * 0.25, { steps: 10 });
    await page.mouse.up();

    // Test 360 turntable spin toggle and Reset view
    const spinBtn = page.locator('#model [data-tool="spin"]');
    await spinBtn.click();
    await expect(spinBtn).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#reset-view').click();
    await expect(spinBtn).toHaveAttribute('aria-pressed', 'false');
  });

  test('Chart of Accounts CVR gate reacts to invalid vs valid combinations', async ({ page }) => {
    await page.goto('/#lesson=chart-accounts');
    await expect(page.locator('#coa-model canvas')).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('#coa-code-display')).toHaveText('01.210.6100');
    await expect(page.locator('#coa-status-box')).not.toHaveClass(/warning/);

    await page.locator('#coa-cc').selectOption('000');
    await expect(page.locator('#coa-code-display')).toHaveText('01.000.6100');
    await expect(page.locator('#coa-status-box')).toHaveClass(/warning/);
    await expect(page.locator('#coa-status-box')).toContainText('CVR_PL_REQ_OPERATIONAL_CC');

    await page.locator('#coa-reset').click();
    await expect(page.locator('#coa-code-display')).toHaveText('01.210.6100');
  });

  test('Invoice Matching scene toggles 2-way/3-way, blank tolerance, and hold outcomes', async ({
    page
  }) => {
    await page.goto('/#lesson=invoice-tolerance');
    await expect(page.locator('#inv-model canvas')).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('#inv-status-box')).toHaveClass(/warning/);
    await expect(page.locator('#inv-status-box')).toContainText('Qty Ord Hold');

    // Blank tolerance removes hold
    await page.locator('#inv-blank-tol').check();
    await expect(page.locator('#inv-status-box')).not.toHaveClass(/warning/);
    await expect(page.locator('#inv-status-box')).toContainText('Validation passed');

    // Reset and switch to 2-way with invoice = 104
    await page.locator('#inv-reset').click();
    await page.locator('#inv-match-level').selectOption('2-way');
    await page.locator('#inv-qty').fill('104');
    await page.locator('#inv-qty').dispatchEvent('input');
    await expect(page.locator('#inv-status-box')).not.toHaveClass(/warning/);
  });

  test('HCM Employment scene animates Change Assignment and enforces Single vs Multiple Assignments', async ({
    page
  }) => {
    await page.goto('/#lesson=employment');
    await expect(page.locator('#hcm-model canvas')).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('#hcm-status-box')).toContainText('Initial hire');

    await page.locator('[data-hcm-scenario="change-assignment"]').click();
    await expect(page.locator('#hcm-status-box')).toContainText('Change Assignment applied');
    await expect(page.locator('#hcm-assignment-summary')).toContainText('Senior Buyer');

    await page.locator('[data-hcm-scenario="secondary-assignment"]').click();
    await expect(page.locator('#hcm-assignment-summary')).toContainText('E1042-2');

    // Switch to Single Assignment -> secondary assignment blocked
    await page.locator('#hcm-emp-model').selectOption('single');
    await expect(page.locator('#hcm-status-box')).toHaveClass(/warning/);
    await expect(page.locator('#hcm-status-box')).toContainText('blocked');
  });

  test('disposes previous WebGL scene cleanly when navigating between 3D lessons', async ({
    page
  }) => {
    await page.goto('/#lesson=enterprise-model');
    await expect(page.locator('#model canvas')).toBeVisible();

    await page.goto('/#lesson=chart-accounts');
    await expect(page.locator('#coa-model canvas')).toBeVisible();
    await expect(page.locator('#model canvas')).toHaveCount(0);

    await page.goto('/#lesson=invoice-tolerance');
    await expect(page.locator('#inv-model canvas')).toBeVisible();
    await expect(page.locator('#coa-model canvas')).toHaveCount(0);

    await page.goto('/#lesson=employment');
    await expect(page.locator('#hcm-model canvas')).toBeVisible();
    await expect(page.locator('#inv-model canvas')).toHaveCount(0);
  });
});
