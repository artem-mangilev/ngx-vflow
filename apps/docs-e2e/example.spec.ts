import { center, drag, expect, test } from './fixtures';

test('the landing page shows the logo as a link to the home page', async ({ page }) => {
  await page.goto('/');

  // The word is drawn in the image, so the link carries the name; the image itself has to load.
  const logo = page.getByRole('link', { name: 'vflow, home' }).locator('img:visible');
  await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});

test.describe('hero flow', () => {
  test('lands on the first screen wired up, and a swatch and a new wire change the gradient', async ({ page }) => {
    await page.goto('/');
    const flow = page.locator('app-hero-flow vflow');
    const node = (id: string) => flow.locator(`[data-v-node="${id}"]`);
    const gradient = node('gradient');
    const row = (name: string) => gradient.locator('[vuiRow]').filter({ hasText: name });
    await expect(flow.locator('[data-v-edge]')).toHaveCount(3);

    // After the entrance every node stands inside the first screen.
    const screen = page.viewportSize()!;
    await expect(async () => {
      for (const box of await flow
        .locator('[data-v-node]')
        .evaluateAll((all) => all.map((one) => one.getBoundingClientRect().toJSON() as DOMRect))) {
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(screen.width);
        expect(box.bottom).toBeLessThanOrEqual(screen.height);
      }
    }).toPass();
    await expect(row('Start')).toContainText('#3282b8');

    await node('start').getByRole('radio', { name: 'Coral' }).click();
    await expect(row('Start')).toContainText('#ff7e6b');

    // A wire from the start color into the end input replaces the wire that was there.
    await drag(
      page,
      node('start').locator('[data-v-handle-type="source"]'),
      row('End').locator('[data-v-handle-type="target"]'),
      10,
    );
    await expect(flow.locator('[data-v-edge]')).toHaveCount(3);
    await expect(row('End')).toContainText('#ff7e6b');

    // A node drags with the mouse.
    const before = await center(node('angle'));
    await drag(page, before, { x: before.x - 40, y: before.y + 20 });
    await expect.poll(async () => (await center(node('angle'))).x).toBeCloseTo(before.x - 40, 0);
  });

  test('fits its nodes into the room the page keeps for them again when the window gets narrower', async ({ page }) => {
    await page.goto('/');
    const flow = page.locator('app-hero-flow vflow');
    // The box beside the copy that the flow fits its nodes into; below 900 pixels it moves under the copy.
    const slot = page.locator('[class*="min-h-[26rem]"]');
    await expect(flow.locator('[data-v-edge]')).toHaveCount(3);

    await page.setViewportSize({ width: 820, height: 720 });

    await expect(async () => {
      const room = (await slot.boundingBox())!;
      const boxes = await flow
        .locator('[data-v-node]')
        .evaluateAll((all) => all.map((one) => one.getBoundingClientRect().toJSON() as DOMRect));
      const left = Math.min(...boxes.map((box) => box.left));
      const right = Math.max(...boxes.map((box) => box.right));
      const top = Math.min(...boxes.map((box) => box.top));
      const bottom = Math.max(...boxes.map((box) => box.bottom));
      expect((left + right) / 2).toBeCloseTo(room.x + room.width / 2, 0);
      expect((top + bottom) / 2).toBeCloseTo(room.y + room.height / 2, 0);
      expect(left).toBeGreaterThanOrEqual(room.x - 1);
      expect(right).toBeLessThanOrEqual(room.x + room.width + 1);
    }).toPass();
  });
});
