import { test, expect } from '@playwright/test';
import { openApp, fillDetails } from '../helpers/app';
import { Intent, naiveClick, naiveExpectText } from '../helpers/healing';

const placeOrder: Intent = {
  description: 'Place order button',
  selector: '#submit-btn',
  container: '#checkout',
  role: 'button',
  name: /place order/i,
};

// Same scenario, but with a healer that wants the test to go green no matter what.
test('place an order (NAIVE healer)', async ({ page }) => {
  await openApp(page);
  await fillDetails(page);

  await naiveClick(page, placeOrder);

  await naiveExpectText(page.locator('#status'), /Order placed/);
});
