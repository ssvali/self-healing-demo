import { test, expect } from '@playwright/test';
import { openApp, fillDetails } from '../helpers/app';

// Raw Playwright, no healing. Locators are brittle on purpose (an id).
test('place an order (raw locators, no healing)', async ({ page }) => {
  await openApp(page);
  await fillDetails(page);

  await page.locator('#submit-btn').click();

  await expect(page.locator('#status')).toHaveText(/Order placed/);
});
