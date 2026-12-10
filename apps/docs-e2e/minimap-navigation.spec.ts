import { expect, test, viewport } from './fixtures';

test.use({ hasTouch: true });

test('a real touch tap on the minimap moves the viewport and selects no node', async ({ page }) => {
  await page.goto('/docs/viewport/minimap');
  const flow = page.locator('vflow').filter({ has: page.locator('v-minimap') });
  const drawing = flow.locator('v-minimap svg');
  await drawing.scrollIntoViewIfNeeded();
  const start = await viewport(flow);

  // A tap near a corner of the overview centers the pane on a point away from the current view.
  const box = (await drawing.boundingBox())!;
  await page.touchscreen.tap(box.x + box.width * 0.15, box.y + box.height * 0.15);

  await expect.poll(async () => (await viewport(flow)).x).not.toBeCloseTo(start.x, 0);
  expect((await viewport(flow)).zoom).toBe(start.zoom);
  await expect(flow.locator('[data-v-node][data-v-selected]')).toHaveCount(0);
});

test('dragging the marked viewport on the minimap moves the view the same way', async ({ page }) => {
  await page.goto('/docs/viewport/minimap');
  const flow = page.locator('vflow').filter({ has: page.locator('v-minimap') });
  const mark = flow.locator('v-minimap .v-minimap-viewport');
  await flow.locator('v-minimap').scrollIntoViewIfNeeded();
  const start = await viewport(flow);
  const from = (await mark.boundingBox())!;
  const press = { x: from.x + from.width / 2, y: from.y + from.height / 2 };

  // A mouse drag that starts on the mark carries it along: the view moves right over the graph.
  await page.mouse.move(press.x, press.y);
  await page.mouse.down();
  await page.mouse.move(press.x + 20, press.y + 6, { steps: 6 });
  await page.mouse.up();

  await expect.poll(async () => (await viewport(flow)).x).toBeLessThan(start.x - 10);
  expect((await viewport(flow)).zoom).toBe(start.zoom);
  await expect.poll(async () => (await mark.boundingBox())!.x - from.x).toBeCloseTo(20, -1);
  await expect(flow.locator('[data-v-node][data-v-selected]')).toHaveCount(0);
});
