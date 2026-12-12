import { center, drag, expect, paneBox, test, viewport, type Locator, type Page } from './fixtures';

test.describe('virtualization', () => {
  // The demo creates 10000 nodes: its first layout takes longer than the fixture waits for, in dev mode most of all.
  test.setTimeout(120_000);

  async function open(page: Page) {
    await page.mainFrame().goto('/docs/performance/virtualization');
    const flow = page.locator('vflow');
    await expect(flow).toBeAttached({ timeout: 60_000 });
    await expect(page.locator('vflow.v-initializing')).toHaveCount(0, { timeout: 60_000 });
    await flow.scrollIntoViewIfNeeded();
    return flow;
  }

  /** Pans by dragging the pane in the gap between two rows of pipelines, where nothing is drawn. */
  async function pan(page: Page, flow: Locator, row: number, dx: number) {
    const pane = await paneBox(flow);
    const { y, zoom } = await viewport(flow);
    const gap = pane.y + y + (row * 100 + 75) * zoom;
    // In steps of at most a third of the pane, so the press stays inside it.
    for (let left = dx; Math.abs(left) > 1;) {
      const move = Math.sign(left) * Math.min(Math.abs(left), pane.width / 3);
      const from = { x: pane.x + pane.width / 2 - move / 2, y: gap };
      await drag(page, from, { x: from.x + move, y: gap });
      left -= move;
    }
  }

  test('nodes the viewport reaches for the first time are mounted, with their edges, focusable and connectable', async ({
    page,
  }) => {
    const flow = await open(page);
    const pane = await paneBox(flow);
    const { x, y, zoom } = await viewport(flow);

    // The pipeline in the middle of the pane, and a step of it three columns beyond the right side of the pane.
    const row = Math.round((pane.height / 2 - y) / zoom / 100);
    const right = (pane.width - x) / zoom;
    const step = Math.floor(right / 150) + 3;
    const id = `${row}-${step}`;
    const node = flow.locator(`[data-v-node="${id}"]`);
    await expect(flow.locator('[data-v-node]').first()).toBeAttached();
    await expect(node, 'a node the viewport has not reached has no view').toHaveCount(0);

    // Bring the step to the middle of the pane with the mouse.
    const middle = (pane.width / 2 - x) / zoom;
    await pan(page, flow, row, -(step * 150 + 50 - middle) * zoom);

    await expect(node).toBeVisible();
    await expect(flow.locator(`[data-v-edge="${row}-${step - 1}>${id}"]`)).toBeAttached();

    // A click selects and focuses it; the arrow keys then reach it like any node.
    await node.click();
    await expect(node).toBeFocused();
    await expect(node).toHaveAttribute('data-v-selected', '');

    // Its handle starts a connection that the node below accepts.
    const below = flow.locator(`[data-v-node="${row + 1}-${step}"] [data-v-handle-type="target"]`);
    await expect(below).toBeVisible();
    const from = await center(node.locator('[data-v-handle-type="source"]'));
    const to = await center(below);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 10 });
    await expect(below).toHaveAttribute('data-v-handle-state', 'valid');
    await page.mouse.up();
    await expect(below).toHaveAttribute('data-v-handle-state', 'idle');
  });
});

test('lazy loading: panning a node into view loads its component', async ({ page }) => {
  await page.goto('/docs/performance/lazy-loading');
  const flow = page.locator('vflow');
  await flow.scrollIntoViewIfNeeded();
  const status = page.locator('p[aria-live]').filter({ hasText: 'Components loaded:' });
  await expect(status).toHaveText('Components loaded: Revenue chart');

  // Orders lies 1000 pixels of the graph to the right: drag the canvas above the nodes to the left until it shows.
  const pane = await paneBox(flow);
  const orders = flow.locator('[data-v-node="orders"]');
  // Under virtualization the node has no element until the viewport reaches it, and then its component loads.
  await expect(async () => {
    const from = { x: pane.x + pane.width - 20, y: pane.y + 10 };
    await drag(page, from, { x: from.x - pane.width / 2, y: from.y });
    await expect(status).toHaveText('Components loaded: Revenue chart, Orders table', { timeout: 500 });
  }).toPass({ intervals: [0] });

  const box = (await orders.boundingBox())!;
  expect(box.x).toBeLessThan(pane.x + pane.width);
  // The component itself is drawn: the node has content, not only the box it was given.
  await expect(orders.locator('*').first()).toBeVisible();
});
