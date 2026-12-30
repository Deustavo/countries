import { expect, test } from '@playwright/test';
import { openGlobe, turnTo } from './globe';

type Scene = {
  markedCodes: () => string[];
  states: Map<string, string>;
};

test.use({ contextOptions: { reducedMotion: 'reduce' } });

/** 4 partes, para os 237 países rodarem em paralelo. */
const PARTS = 4;
for (let part = 0; part < PARTS; part++) {
  test(`todos os países podem ser selecionados (${part + 1} de ${PARTS})`, async ({
    page,
    hasTouch,
  }) => {
    test.setTimeout(120_000);
    await openGlobe(page, { size: 'endless' });
    const codes = await page.evaluate(() =>
      (window as unknown as { __globe: Scene }).__globe.markedCodes().sort(),
    );
    expect(codes).toHaveLength(237);

    const missed: string[] = [];
    for (const code of codes.filter((_, i) => i % PARTS === part)) {
      const { x, y } = await turnTo(page, code);
      await (hasTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      const picked = await page.evaluate(async () => {
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        return [...(window as unknown as { __globe: Scene }).__globe.states.keys()].join();
      });
      if (picked !== code) missed.push(`${code} → ${picked}`);
    }
    expect(missed).toEqual([]);
  });
}
