import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('signs in, navigates and signs out', async ({ page }) => {
  await signIn(page, 'admin');
  await expect(page.getByText('Total equipment')).toBeVisible();

  await page.getByRole('link', { name: 'Site Analytics' }).click();
  await expect(page.getByRole('heading', { name: 'Analytics' })).toBeVisible();
  await page.getByRole('link', { name: 'Equipment' }).click();
  await expect(page.getByRole('heading', { name: 'Equipment' })).toBeVisible();

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test('returns to the requested page after signing in, and stays signed in', async ({ page }) => {
  await signIn(page, 'manager', '/analytics');
  await expect(page).toHaveURL(/\/analytics$/);

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Analytics' })).toBeVisible();
});

test('blocks a restricted route and the API behind it', async ({ page }) => {
  await signIn(page, 'operator');
  await page.goto('/analytics');
  await expect(page.getByRole('heading', { name: 'Access denied' })).toBeVisible();

  const status = await page.evaluate(async () => {
    const stored = JSON.parse(localStorage.getItem('ops.auth') ?? '{}');
    const response = await fetch('/api/dashboard/utilization', {
      headers: { Authorization: `Bearer ${stored.state.session.token}` },
    });
    return response.status;
  });
  expect(status).toBe(403);
});

test('signs out when the API rejects the token', async ({ page }) => {
  await signIn(page, 'admin');
  await page.route('**/api/equipment?*', (route) =>
    route.fulfill({ status: 401, json: { message: 'Expired' } }),
  );
  await page.getByRole('link', { name: 'Equipment' }).click();

  await expect(page.getByText('Your session expired. Sign in again.')).toBeVisible();
});

test('switches theme and remembers it', async ({ page }) => {
  await signIn(page, 'admin');
  await page.getByRole('button', { name: 'Use dark theme' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);

  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);

  // The login screen follows the theme too, also when it is the first screen loaded.
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/dark/);
});
