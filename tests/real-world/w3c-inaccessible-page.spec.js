const { test } = require('@playwright/test');
const { AxeUtils } = require('../../utils/axeUtils');

// This public W3C teaching page is deliberately inaccessible.
// The audit should fail so you can inspect violations in the Playwright report.
test('W3C inaccessible demo: expects no violations and intentionally fails', async ({
  page,
}) => {
  const axe = new AxeUtils(page);

  await page.goto('https://www.w3.org/WAI/demos/bad/before/home.html');

  await axe.audit();
});
