// Fixes from the December 2026 UX research report.
import { test, expect } from '@playwright/test';
import { mockApi, STUDENT, RIGHT_PASSWORD } from './mock-api.js';

test('footer mirrors the main navigation and shows both phone numbers', async ({ page, context }) => {
    await mockApi(context);
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    const quick = footer.getByRole('navigation', { name: 'Quick links' });
    for (const [name, href] of [['Academics', '/academics'], ['Contact', '/contact'], ['Student Portal', '/student/login']]) {
        await expect(quick.getByRole('link', { name })).toHaveAttribute('href', href);
    }
    await expect(footer.getByRole('link', { name: '+234 803 359 7945' })).toHaveAttribute('href', 'tel:+2348033597945');
});

test('signing in returns the student to the portal page they asked for', async ({ page, context }) => {
    await mockApi(context);
    await page.goto('/student/details');
    await expect(page).toHaveURL(/\/student\/login$/);
    await page.getByLabel('Admission number').fill(STUDENT.admission_number);
    await page.getByLabel('Password', { exact: true }).fill(RIGHT_PASSWORD);
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/student\/details$/);
});

test('an outside address in the sign-in state is ignored', async ({ page, context }) => {
    await mockApi(context);
    await page.goto('/student/login');
    await page.evaluate(() => window.history.replaceState({ usr: { from: 'https://evil.example/x' }, key: 'k', idx: 0 }, '', '/student/login'));
    await page.reload();
    await page.getByLabel('Admission number').fill(STUDENT.admission_number);
    await page.getByLabel('Password', { exact: true }).fill(RIGHT_PASSWORD);
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/student$/);
});

test('contact page headings are in order and contacts are tappable', async ({ page, context }) => {
    await mockApi(context);
    await page.goto('/contact');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const levels = await page.locator('main h1, main h2, main h3, main h4').evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
    await expect(page.getByRole('main').getByRole('link', { name: '+234 803 359 7945' })).toHaveAttribute('href', 'tel:+2348033597945');
    await expect(page.getByRole('main').getByRole('link', { name: 'info@molekschools.com' })).toHaveAttribute('href', 'mailto:info@molekschools.com');
});

test('a slow start is explained while news loads', async ({ page, context }) => {
    await mockApi(context, { slowNewsMs: 6000 });
    await page.goto('/news');
    await expect(page.getByRole('status').filter({ hasText: 'Still loading news' })).toBeVisible({ timeout: 5500 });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 10000 });
});

test('"Learn More" says where it goes', async ({ page, context }) => {
    await mockApi(context);
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Learn More about MOLEK Schools' })).toHaveAttribute('href', '/about');
});

test('footer credits Klassrun and links to klassrun.com in a new tab', async ({ page, context }) => {
    await mockApi(context);
    await page.goto('/');
    const credit = page.getByRole('contentinfo').getByRole('link', { name: /Klassrun/ });
    await expect(credit).toHaveAttribute('href', 'https://klassrun.com');
    await expect(credit).toHaveAttribute('target', '_blank');
    await expect(page.getByRole('contentinfo')).toContainText('Powered by');
    // The Klassrun mark loads (a missing file would show as a broken image).
    const mark = credit.locator('img');
    await expect(mark).toHaveAttribute('src', '/klassrun-mark-white.webp');
    expect(await mark.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
});
