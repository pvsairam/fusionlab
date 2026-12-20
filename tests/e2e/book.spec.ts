import { expect, test } from '@playwright/test';

test.describe('FusionLab textbook shell, navigation, and accessibility', () => {
  test('loads cleanly with zero console errors, zero page errors, and preserved enterprise essay', async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', err => pageErrors.push(String(err)));

    await page.goto('/');
    await expect(page.locator('h1')).toContainText('The anatomy of an enterprise');

    // Interactive ledger slab check
    await page.locator('[data-part="2"]').click();
    await expect(page.locator('#part-title')).toHaveText('Choose the accounting currency.');

    // Interactive invoice trace check
    await page.locator('#bu-select').selectOption('Corporate BU');
    await page.locator('#run').click();
    await expect(page.locator('#trace-status')).toContainText('primary ledger', { timeout: 6000 });

    // Interactive client decision check
    await page.locator('#requirement').selectOption('currency');
    await expect(page.locator('#decision')).toContainText('Evaluate a separate ledger');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('supports pillar, module, and submodule overview pages and 4-level contents tree', async ({
    page
  }) => {
    await page.goto('/#pillar=erp');
    await expect(page.locator('h1')).toContainText('ERP');
    await expect(page.locator('.overview-visual')).toBeVisible();

    await page.locator('.overview-node', { hasText: 'Accounts Payable' }).click();
    await expect(page.locator('h1')).toHaveText('Accounts Payable');
    await expect(page).toHaveURL(/#module=ap/);

    await page.locator('.overview-node', { hasText: 'Matching, Holds' }).click();
    await expect(page.locator('h1')).toContainText('Matching, Holds');
    await expect(page).toHaveURL(/#submodule=ap-controls/);

    await page.locator('.overview-node', { hasText: 'Invoice matching and tolerances' }).click();
    await expect(page.locator('h1')).toContainText('Invoice matching and tolerances');
  });

  test('supports keyboard search dialog, saved lessons, and previous/next navigation', async ({
    page,
    isMobile
  }) => {
    await page.goto('/#lesson=chart-accounts');
    await expect(page.locator('h1')).toContainText('Chart of accounts');

    // Save lesson and check Saved page
    await page.locator('#bookmark').click();
    await expect(page.locator('#bookmark')).toHaveText('Saved');
    await page.goto('/#lesson=saved');
    await expect(page.locator('.module-list-item', { hasText: 'Chart of accounts' })).toBeVisible();

    // Search via keyboard '/' or button
    if (isMobile) {
      await page.locator('#search-open').click();
    } else {
      await page.keyboard.press('/');
    }
    await expect(page.locator('#search-dialog')).toBeVisible();
    await page.locator('#search-input').fill('Work relationships');
    await page.locator('#search-input').press('Enter');
    await expect(page.locator('h1')).toContainText('Work relationships and assignments');

    // Next lesson footer button
    const nextBtn = page.locator('#lesson-footer button').nth(1);
    await nextBtn.click();
    await expect(page.locator('h1')).toHaveText('Actions and reasons');
  });

  test('has no horizontal overflow on mobile and opens/closes contents drawer with Escape', async ({
    page
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'Mobile-only layout test');
    await page.goto('/');
    await page.waitForTimeout(600);

    const overflowX = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflowX).toBe(false);

    await page.locator('#menu').click();
    await expect(page.locator('#contents')).toHaveClass(/open/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#contents')).not.toHaveClass(/open/);
  });
});
