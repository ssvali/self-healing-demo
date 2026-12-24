import { Locator, Page, expect, test } from '@playwright/test';

/**
 * What the test MEANS, not just how it finds the element today.
 * The healers use this to look for a replacement.
 */
export type Intent = {
  description: string;                       // human-readable, shows up in logs
  selector: string;                          // the original (brittle) locator
  container: string;                         // where the element lives
  role: 'button' | 'textbox' | 'link';
  name: RegExp;                              // the accessible name that expresses the intent
};

function logHeal(kind: 'HEAL' | 'FALSE-HEAL RISK' | 'REVIEW', message: string) {
  const line = `[${kind}] ${message}`;
  console.log(`   ${line}`);
  // Shows up in the HTML report so a reviewer can see every heal.
  test.info().annotations.push({ type: kind.toLowerCase().replace(/\s+/g, '-'), description: message });
}

/* ------------------------------------------------------------------ */
/* NAIVE healer: "make the test run, whatever it takes".               */
/* This is what a badly governed healer does. Do not copy it.          */
/* ------------------------------------------------------------------ */

export async function naiveClick(page: Page, intent: Intent) {
  // 1. original locator
  const original = page.locator(intent.selector);
  if ((await original.count()) === 1) return original.click();

  // 2. role + name (a reasonable repair)
  const byRole = page.getByRole(intent.role, { name: intent.name });
  if ((await byRole.count()) === 1) {
    logHeal('HEAL', `${intent.description}: "${intent.selector}" -> role=${intent.role} name=${intent.name}`);
    return byRole.click();
  }

  // 3. "best remaining candidate" in the same container (the dangerous step)
  const anyButton = page.locator(`${intent.container} ${intent.role}`).first();
  if ((await anyButton.count()) > 0) {
    const label = (await anyButton.textContent())?.trim();
    logHeal('FALSE-HEAL RISK', `${intent.description}: nothing matched, clicking "${label}" instead`);
    return anyButton.click();
  }

  throw new Error(`Could not heal "${intent.description}"`);
}

/** Naive assertion healing: if the text doesn't match, settle for "the element is visible". */
export async function naiveExpectText(locator: Locator, expected: RegExp) {
  try {
    await expect(locator).toHaveText(expected);
  } catch (err) {
    if (await locator.isVisible()) {
      logHeal('FALSE-HEAL RISK', `assertion relaxed: text did not match ${expected}, now only checks visibility`);
      await expect(locator).toBeVisible();
      return;
    }
    throw err;
  }
}

/* ------------------------------------------------------------------ */
/* GOVERNED healer: repair locators, never intent.                     */
/* ------------------------------------------------------------------ */

export async function governedClick(page: Page, intent: Intent) {
  // 1. original locator
  const original = page.locator(intent.selector);
  if ((await original.count()) === 1) return original.click();

  // 2. only accept a candidate that matches the INTENT (role + accessible name),
  //    exactly one match, inside the expected container, and enabled.
  const candidate = page.locator(intent.container).getByRole(intent.role, { name: intent.name });
  const matches = await candidate.count();

  if (matches === 1 && (await candidate.isEnabled())) {
    logHeal('HEAL', `${intent.description}: "${intent.selector}" -> role=${intent.role} name=${intent.name}`);
    logHeal('REVIEW', `update the locator for "${intent.description}" in the source before merging`);
    return candidate.click();
  }

  // 3. No candidate that matches the intent: this is a product problem, not a locator problem.
  throw new Error(
    `No element matches the intent "${intent.description}" ` +
      `(role=${intent.role}, name=${intent.name}). Refusing to heal: this may be a real defect.`
  );
}
// Note: there is deliberately no governedExpect. Assertions are never healed; use plain expect().
