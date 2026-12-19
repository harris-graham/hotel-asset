import { expect, test } from '@playwright/test';

test('login → add stock → transfer → write-off', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Username').fill('admin');
  await page.getByLabel('Password').fill('e2e-password-1');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

  // Entity
  await page.getByRole('link', { name: 'Entities' }).click();
  await page.getByRole('button', { name: 'New entity' }).click();
  await page.getByLabel('Name').fill('Main wing');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('cell', { name: 'Main wing' })).toBeVisible();

  // Two rooms
  await page.getByRole('link', { name: 'Locations' }).click();
  for (const room of ['Room 101', 'Room 102']) {
    await page.getByRole('button', { name: 'New location' }).click();
    await page.getByLabel('Name').fill(room);
    await page.getByLabel('Entity').selectOption({ label: 'Main wing' });
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('cell', { name: room })).toBeVisible();
  }

  // Material
  await page.getByRole('link', { name: 'Materials' }).click();
  await page.getByRole('button', { name: 'New material' }).click();
  await page.getByLabel('Name').fill('Lamp');
  await page.getByLabel('Price').fill('25');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('cell', { name: 'Lamp' })).toBeVisible();

  // Stock 10 lamps in Room 101
  await page.getByRole('link', { name: 'Inventory' }).click();
  await page.getByRole('button', { name: 'Add stock' }).click();
  await page.getByLabel('Material').selectOption({ label: 'Lamp' });
  await page.getByLabel('Location').selectOption({ label: 'Room 101 (Main wing)' });
  await page.getByLabel('Quantity').fill('10');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('row', { name: /Lamp.*Room 101.*10/ })).toBeVisible();

  // Transfer 4 to Room 102
  await page.getByRole('link', { name: 'Transfers' }).click();
  await page.getByRole('button', { name: 'New transfer' }).click();
  await page.getByLabel('Material').selectOption({ label: 'Lamp' });
  await page.getByLabel('From').selectOption({ label: 'Room 101 (Main wing)' });
  await page.getByLabel('To').selectOption({ label: 'Room 102 (Main wing)' });
  await page.getByLabel('Quantity').fill('4');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('cell', { name: 'admin' })).toBeVisible();

  // Write off the 4 lamps in Room 102
  await page.getByRole('link', { name: 'Write-offs' }).click();
  await page.getByRole('button', { name: 'New write-off' }).click();
  await page.getByLabel('Material').selectOption({ label: 'Lamp' });
  await page.getByLabel('Location').selectOption({ label: 'Room 102 (Main wing)' });
  await page.getByLabel('Quantity').fill('4');
  await page.getByLabel('Reason').fill('Broken');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('cell', { name: 'Broken' })).toBeVisible();

  // Final stock: 6 in Room 101, nothing left in Room 102
  await page.getByRole('link', { name: 'Inventory' }).click();
  await expect(page.getByRole('row', { name: /Lamp.*Room 101.*6/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Room 102/ })).toHaveCount(0);

  // User counters
  await page.getByRole('link', { name: 'Users' }).click();
  await expect(page.getByRole('row', { name: /admin.*admin.*1.*1/ })).toBeVisible();
});
