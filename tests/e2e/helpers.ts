import { expect, type Page } from '@playwright/test';

export type Account = 'admin' | 'manager' | 'operator';

export async function signIn(page: Page, account: Account, path = '/') {
  await page.goto(path);
  await page.getByLabel('Email').fill(`${account}@ops.test`);
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
}
