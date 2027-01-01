/**
 * Measures the 10,000-row table before and during the 30-second stress test.
 *
 *   npm run build
 *   npx vite preview --port 4173     (with the API running: npx tsx server/index.ts)
 *   npm run measure
 *
 * BASE_URL, CPU_THROTTLE (1 = none), LABEL and SCREENSHOT are optional.
 */
import { chromium } from '@playwright/test';

const baseURL = process.env.BASE_URL ?? 'http://localhost:4173';
const throttle = Number(process.env.CPU_THROTTLE ?? 1);
const label = process.env.LABEL ?? 'current';

const browser = await chromium.launch();
const page = await browser.newPage({ baseURL, viewport: { width: 1360, height: 860 } });
page.setDefaultTimeout(180_000);
const cdp = await page.context().newCDPSession(page);

const heapMB = async () => {
  await cdp.send('HeapProfiler.collectGarbage');
  return Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize / 1e5) / 10;
};
const tableReady = () =>
  page.waitForFunction(
    () => document.querySelector('table')?.getAttribute('aria-rowcount') === '10001',
  );

await page.goto('/equipment');
await page.getByLabel('Email').fill('admin@ops.test');
await page.getByLabel('Password').fill('password123');
await page.getByRole('button', { name: 'Sign in' }).click();
await page.getByRole('status').filter({ hasText: 'Live' }).waitFor();
await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });

await page.getByRole('combobox', { name: 'Rows per page' }).click();
const loadStart = Date.now();
await page.getByRole('option', { name: '10,000 rows' }).click();
await tableReady();
const loadMs = Date.now() - loadStart;
const domRows = await page.locator('tbody tr').count();
const heapBeforeMB = await heapMB();

await page.getByRole('link', { name: 'Live Stream' }).click();
await page.getByRole('button', { name: 'Run 30 s stress test' }).click();
await page.goBack();
await tableReady();

await page.evaluate(() => {
  const stats = { long: [], frames: 0, worst: 0, start: performance.now(), done: false };
  window.__stats = stats;
  new PerformanceObserver((list) =>
    list.getEntries().forEach((entry) => stats.long.push(entry.duration)),
  ).observe({ type: 'longtask' });
  let last = performance.now();
  const frame = (now) => {
    stats.frames += 1;
    stats.worst = Math.max(stats.worst, now - last);
    last = now;
    if (!stats.done) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
});

await page.waitForTimeout(10_000);
if (process.env.SCREENSHOT) await page.screenshot({ path: process.env.SCREENSHOT });
const clickStart = Date.now();
await page.getByRole('button', { name: 'Code' }).click();
await page.locator('th[aria-sort]').waitFor();
const sortClickMs = Date.now() - clickStart;
await page.waitForTimeout(15_000);

const frames = await page.evaluate(() => {
  const stats = window.__stats;
  stats.done = true;
  const seconds = (performance.now() - stats.start) / 1000;
  return {
    seconds: Math.round(seconds),
    fps: Math.round((stats.frames / seconds) * 10) / 10,
    worstFrameMs: Math.round(stats.worst),
    longTasks: stats.long.length,
    longestTaskMs: Math.round(Math.max(0, ...stats.long)),
    blockedMs: Math.round(stats.long.reduce((sum, duration) => sum + duration - 50, 0)),
  };
});
await page.waitForTimeout(12_000);
const heapAfterMB = await heapMB();

console.log(
  JSON.stringify({
    label,
    throttle,
    browser: browser.version(),
    loadMs,
    domRows,
    ...frames,
    sortClickMs,
    heapBeforeMB,
    heapAfterMB,
  }),
);
await browser.close();
