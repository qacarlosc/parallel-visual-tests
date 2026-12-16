import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill('demo');
    await page.getByLabel('Password').fill('demo123');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/dashboard/);
  });

  test('shows the task summary', async ({ page }) => {
    const summary = page.getByRole('region', { name: 'Task summary' });
    await expect(summary).toContainText('Open tasks12');
    await expect(summary).toContainText('In progress5');
    await expect(summary).toContainText('Done this week23');
  });

  test('lists recent tasks', async ({ page }) => {
    const rows = page.getByRole('table', { name: 'Recent tasks' }).getByRole('row');
    await expect(rows).toHaveCount(6); // header + 5 tasks
    await expect(rows.nth(1)).toContainText('Design onboarding flow');
  });

  test('has a New task button', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'New task' })).toBeVisible();
  });

  for (const section of ['Projects', 'Team', 'Reports']) {
    test(`navigates to ${section}`, async ({ page }) => {
      await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: section }).click();
      await expect(page.getByRole('heading', { level: 1, name: section })).toBeVisible();
    });
  }

  test('dashboard matches the visual baseline', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'New task' })).toBeVisible();
    await expect(page).toHaveScreenshot('dashboard-baseline.png', { fullPage: true });
  });
});
