import { Page, test } from '@playwright/test';

/** Opens the demo page at the version of the current Playwright project (app-v1, app-v2, app-v3). */
export async function openApp(page: Page) {
  const version = test.info().project.metadata.version as string;
  await page.goto(`/?v=${version}`);
  return version;
}

export async function fillDetails(page: Page) {
  await page.getByLabel('Full name').fill('Asha Rao');
  await page.getByLabel('Email').fill('asha@example.com');
}
