import { expect, test } from './fixtures';

// A touch phone: the pointer is coarse, so a finger on the pane scrolls the page.
test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

for (const page of ['workflow', 'pipeline', 'erd-schema-mapping', 'relationships-map']) {
  test(`${page}: the whole scene fits a phone and a finger scrolls the page`, async ({ page: tab }) => {
    await tab.goto(`/examples/applications/${page}`);

    for (const flow of await tab.locator('vflow').all()) {
      await flow.scrollIntoViewIfNeeded();
      // Every node lies inside the frame of its flow, measured together so a scroll between them cannot skew it.
      const fits = () =>
        flow.evaluate((el) => {
          const f = el.getBoundingClientRect();
          const nodes = [...el.querySelectorAll('[data-v-node]')].map((node) => node.getBoundingClientRect());
          return (
            nodes.length > 0 &&
            nodes.every(
              (r) => r.left >= f.left - 1 && r.right <= f.right + 1 && r.top >= f.top - 1 && r.bottom <= f.bottom + 1,
            )
          );
        });

      await expect.poll(fits).toBe(true);
      expect(
        await flow
          .locator('[style*="touch-action"]')
          .first()
          .evaluate((el) => el.style.touchAction),
      ).toBe('pan-x pan-y');
    }
  });
}
