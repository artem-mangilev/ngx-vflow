import { center, drag, expect, flowPoint, pathPoint, test, type Locator, type Page } from './fixtures';

/** The flow of a docs page that holds the node with this id. */
async function flowWith(page: Page, route: string, node: string) {
  await page.goto(route);
  const flow = page.locator('vflow').filter({ has: page.locator(`[data-v-node="${node}"]`) });
  await flow.scrollIntoViewIfNeeded();
  return flow;
}

/** Client boxes of several elements read in one go, so nothing moves between them. */
function boxes(flow: Locator, ids: string[]) {
  return flow.evaluate(
    (element, ids) =>
      ids.map((id) => element.querySelector(`[data-v-node="${id}"]`)!.getBoundingClientRect().toJSON() as DOMRect),
    ids,
  );
}

test.describe('subflows', () => {
  test('dragging a group moves its children and nested groups with it', async ({ page }) => {
    const flow = await flowWith(page, '/docs/nodes/subflows', 'order');
    const ids = ['order', 'validate', 'charge', 'delivery', 'pack', 'ship'];
    const before = await boxes(flow, ids);
    const header = flow.locator('[data-v-node="order"] header');
    const from = await center(header);

    await drag(page, from, { x: from.x + 40, y: from.y + 30 });

    await expect(async () => {
      const after = await boxes(flow, ids);
      after.forEach((box, index) => {
        expect(box.x - before[index].x, ids[index]).toBeCloseTo(40, 0);
        expect(box.y - before[index].y, ids[index]).toBeCloseTo(30, 0);
      });
    }).toPass();
  });

  test('a child dragged past the side of its parent stays inside it', async ({ page }) => {
    const flow = await flowWith(page, '/docs/nodes/subflows', 'order');
    const order = flow.locator('[data-v-node="order"]');
    const validate = flow.locator('[data-v-node="validate"]');
    const parent = await flowPoint(order);
    const start = await flowPoint(validate);
    const from = await center(validate);

    // Far past the left and the top of the group: the child stops at its border. Auto-pan may move the view, so the
    // boxes are compared in one reading.
    await drag(page, from, { x: from.x - 200, y: from.y - 150 }, 12);

    await expect.poll(async () => (await flowPoint(validate)).x).toBeLessThan(start.x);
    const [group, child] = await boxes(flow, ['order', 'validate']);
    expect(child.left).toBeGreaterThanOrEqual(group.left - 1);
    expect(child.top).toBeGreaterThanOrEqual(group.top - 1);
    // The parent neither moved nor grew.
    expect(await flowPoint(order)).toEqual(parent);
    expect(group.width).toBeCloseTo((await order.boundingBox())!.width, 0);
  });
});

test.describe('snapping', () => {
  test('a dragged node lands on the grid of the flow', async ({ page }) => {
    const flow = await flowWith(page, '/docs/viewport/snapping', 'draft');
    const draft = flow.locator('[data-v-node="draft"]');
    const start = await flowPoint(draft);
    const from = await center(draft);

    // 37 and 61 pixels of the screen are no whole number of 25-pixel cells at any zoom the demo fits to.
    await drag(page, from, { x: from.x + 37, y: from.y + 61 });

    await expect.poll(async () => (await flowPoint(draft)).x).not.toBe(start.x);
    const point = await flowPoint(draft);
    expect(point.x % 25).toBe(0);
    expect(point.y % 25).toBe(0);
  });

  test('a node released near the level of a neighbour snaps level with it', async ({ page }) => {
    const flow = await flowWith(page, '/docs/viewport/snapping', 'alerts');
    const alerts = flow.locator('[data-v-node="alerts"]');
    const metrics = flow.locator('[data-v-node="metrics"]');
    const from = await center(alerts);
    const level = await center(metrics);

    // Released 3 pixels off the level of Metrics, within the tolerance of the helper.
    await drag(page, from, { x: from.x, y: level.y + 3 }, 8);

    await expect.poll(async () => (await flowPoint(alerts)).y).toBe((await flowPoint(metrics)).y);
  });
});

test.describe('node toolbar', () => {
  test('each node shows its own toolbar on its side, and the button acts on that node', async ({ page }) => {
    // Found by the node that stays: the flow is still the same once Fetch orders is deleted.
    const flow = await flowWith(page, '/docs/nodes/node-toolbar', 'remind');
    const fetch = flow.locator('[data-v-node="fetch"]');
    const remind = flow.locator('[data-v-node="remind"]');
    const top = fetch.locator('v-node-toolbar');
    const bottom = remind.locator('v-node-toolbar');
    await expect(top).toBeVisible();
    await expect(bottom).toBeVisible();

    // Above Fetch orders, below Send reminder.
    expect((await top.boundingBox())!.y + (await top.boundingBox())!.height).toBeLessThanOrEqual(
      (await fetch.boundingBox())!.y + 1,
    );
    expect((await bottom.boundingBox())!.y).toBeGreaterThanOrEqual(
      (await remind.boundingBox())!.y + (await remind.boundingBox())!.height - 1,
    );

    // The toolbar travels with its node.
    const before = (await top.boundingBox())!;
    const from = await center(fetch);
    await drag(page, from, { x: from.x + 30, y: from.y + 20 });
    await expect.poll(async () => (await top.boundingBox())!.x - before.x).toBeCloseTo(30, 0);

    await top.getByRole('button', { name: 'Delete' }).click();
    await expect(fetch).toHaveCount(0);
    await expect(remind).toHaveCount(1);
    await expect(flow.locator('[data-v-edge]')).toHaveCount(0);
  });
});

test('an edge label stays on its edge while a node at its end is dragged', async ({ page }) => {
  const flow = await flowWith(page, '/docs/edges/labels', 'review');
  const path = flow.locator('[data-v-edge="customer-review"] [data-v-interactive-edge]');
  // Labels are HTML in a layer of their own, not inside the SVG of the edge.
  const label = flow.getByText('writes', { exact: true });

  // The label is centered on its edge: the middle of the path is the middle of the label.
  const onPath = async () => {
    const box = (await label.boundingBox())!;
    const middle = await pathPoint(path, 0.5);
    return Math.hypot(box.x + box.width / 2 - middle.x, box.y + box.height / 2 - middle.y);
  };
  await expect.poll(onPath).toBeLessThan(2);
  const before = await center(label);

  const from = await center(flow.locator('[data-v-node="review"]'));
  await drag(page, from, { x: from.x - 60, y: from.y + 50 });

  await expect.poll(async () => (await center(label)).y).toBeGreaterThan(before.y + 10);
  await expect.poll(onPath).toBeLessThan(2);
});

test('a portal note placed from the rectangle of a node shows beside it and follows it', async ({ page }) => {
  const flow = await flowWith(page, '/docs/viewport/portal', 'payment');
  const payment = flow.locator('[data-v-node="payment"]');
  const note = flow.getByText('this note is not a node', { exact: false });
  // To the right of the node, by 16 pixels of the graph at the zoom of the view.
  const gap = async () =>
    (await note.boundingBox())!.x - ((await payment.boundingBox())!.x + (await payment.boundingBox())!.width);
  await expect(note).toBeVisible();
  const first = await gap();
  expect(first).toBeGreaterThan(0);
  const before = (await note.boundingBox())!;

  const from = await center(payment);
  await drag(page, from, { x: from.x + 50, y: from.y + 30 });

  await expect.poll(async () => (await note.boundingBox())!.x - before.x).toBeCloseTo(50, 0);
  expect((await note.boundingBox())!.y - before.y).toBeCloseTo(30, 0);
  expect(await gap()).toBeCloseTo(first, 0);
});
