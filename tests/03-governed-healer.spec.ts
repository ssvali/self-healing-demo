import { test, expect } from '@playwright/test';
import { openApp, fillDetails } from '../helpers/app';
import { Intent, governedClick } from '../helpers/healing';

const placeOrder: Intent = {
  description: 'Place order button',
  selector: '#submit-btn',
  container: '#checkout',
  role: 'button',
  name: /place order/i,
};

// Same scenario with a governed healer: it repairs locators, logs every heal,
// refuses to guess, and the assertion is never healed.
test('place an order (GOVERNED healer)', async ({ page }) => {
  await openApp(page);
  await fillDetails(page);

  await governedClick(page, placeOrder);

  await expect(page.locator('#status')).toHaveText(/Order placed/); // plain expect, never healed
});
