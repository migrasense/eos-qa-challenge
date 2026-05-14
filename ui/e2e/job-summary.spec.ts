import { test, expect } from '@playwright/test';

test.describe('Job Status Summary UI', () => {
  test('displays all jobs on page load', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByText('Job Status Summary')).toBeVisible();

    await expect(page.getByRole('columnheader', { name: 'Job Name' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Status' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Region' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Days Planned' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: '% Complete' })).toBeVisible();

    await expect(page.getByText('Permian Basin Alpha')).toBeVisible();
  });

  test('populates region dropdown with All Regions first', async ({ page }) => {
    await page.goto('/');

    const dropdown = page.getByRole('combobox');

    await expect(dropdown).toBeVisible();
    await expect(dropdown.locator('option').first()).toHaveText('All Regions');
  });

  test('filters jobs by selected region and restores all jobs', async ({ page }) => {
    await page.goto('/');

    const dropdown = page.getByRole('combobox');

    await dropdown.selectOption({ label: 'Permian' });

    await expect(page.getByText('Permian Basin Alpha')).toBeVisible();
    await expect(page.getByText('Eagle Ford')).not.toBeVisible();

    await dropdown.selectOption({ label: 'All Regions' });

    await expect(page.getByText('Permian Basin Alpha')).toBeVisible();
    await expect(page.getByText('Eagle Ford')).toBeVisible();
  });

  test('renders status badges with expected colors', async ({ page }) => {
    await page.goto('/');
  
    const activeBadge = page.getByText('Active').first();
    const plannedBadge = page.getByText('Planned').first();
    const completeBadge = page.getByText('Complete').first();
  
    await expect(activeBadge).toBeVisible();
    await expect(plannedBadge).toBeVisible();
    await expect(completeBadge).toBeVisible();
  
    await expect(activeBadge).toHaveClass(/green|success|active/i);
    await expect(plannedBadge).toHaveClass(/blue|planned|info/i);
    await expect(completeBadge).toHaveClass(/gray|grey|complete/i);
  });
});