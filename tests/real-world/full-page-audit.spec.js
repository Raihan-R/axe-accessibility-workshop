const { test } = require('@playwright/test');
const { AxeUtils } = require('../../utils/axeUtils');

test.describe('Real-world example: full page axe audit', () => {
  let axe;

  test.beforeEach(async ({ page }) => {
    axe = new AxeUtils(page);
  });

  test('runs an accessibility audit and expects no axe-core violations', async ({
    page,
  }) => {
    await page.goto('/pages/real-world-example.html');

    await axe.audit();
  });

  // This public W3C teaching page is deliberately inaccessible.
  // Excluded from CI by its tag; run locally to inspect the failure report.
  test('W3C inaccessible demo: expects no violations and intentionally fails @expectedFail', async ({
    page,
  }) => {
    await page.goto('https://www.w3.org/WAI/demos/bad/before/home.html');

    await axe.audit();
  });
});
