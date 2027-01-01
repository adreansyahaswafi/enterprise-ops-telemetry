import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('searches and filters, and keeps both in the URL', async ({ page }) => {
  await signIn(page, 'operator', '/equipment');

  await page.getByRole('searchbox').fill('EXC-0001');
  await expect(page).toHaveURL(/search=EXC-0001/);
  await expect(page.getByText('1 records')).toBeVisible();

  await page.getByRole('button', { name: 'Reset' }).click();
  await page.getByRole('combobox', { name: 'Status' }).click();
  await page.getByRole('option', { name: 'Breakdown' }).click();
  await expect(page).toHaveURL(/status=BREAKDOWN/);

  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Status' })).toHaveText(/Breakdown/);
});

test('creates equipment', async ({ page }) => {
  await signIn(page, 'manager', '/equipment');
  await page.getByRole('button', { name: 'New equipment' }).click();
  await page.getByRole('dialog').getByLabel('Code', { exact: true }).fill('TST-0001');
  await page.getByRole('dialog').getByLabel('Name').fill('Created by E2E');
  await page.getByRole('button', { name: 'Create equipment' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();

  await page.getByRole('searchbox').fill('TST-0001');
  await expect(page.getByRole('cell', { name: 'Created by E2E' })).toBeVisible();
});

test('reports a failed update and keeps the old value', async ({ page }) => {
  await signIn(page, 'admin', '/equipment/eq-5');
  const heading = page.getByRole('heading', { level: 1 });
  const original = await heading.innerText();
  await page.route('**/api/equipment/eq-5', (route) =>
    route.request().method() === 'PUT'
      ? route.fulfill({ status: 500, json: { message: 'Server error' } })
      : route.continue(),
  );

  await page.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Name').fill('Should not stick');
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByRole('dialog').getByRole('alert')).toHaveText('Server error');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(heading).toHaveText(original);
});

test('detects two people editing the same equipment', async ({ page, context }) => {
  await signIn(page, 'admin', '/equipment/eq-9');
  const other = await context.newPage();
  await other.goto('/equipment/eq-9');
  await page.getByRole('button', { name: 'Edit' }).click();

  await other.getByRole('button', { name: 'Edit' }).click();
  await other.getByLabel('Name').fill('Saved first');
  await other.getByRole('button', { name: 'Save changes' }).click();
  await expect(other.getByRole('dialog')).toBeHidden();

  await page.getByLabel('Name').fill('Saved second');
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByText('Someone else changed this equipment')).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Saved first' })).toBeVisible();
});
