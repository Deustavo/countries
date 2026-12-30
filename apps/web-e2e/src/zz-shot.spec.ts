import { test } from '@playwright/test';
test('shot', async ({ page }, info) => {
  await page.goto('/');
  await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/claude-1000/s/903052012738/scratchpad/' + info.project.name + '-dark.png' });
  await page.getByRole('switch').click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/claude-1000/s/903052012738/scratchpad/' + info.project.name + '-light.png' });
});
