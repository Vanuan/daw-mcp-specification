import { test, expect, type Page } from '@playwright/test';

async function gotoMiso(page: Page) {
  await page.goto('/miso/');
  await expect(page.locator('#miso-play-board .miso-play-hex').first()).toBeVisible();
  await expect(page.locator('.miso-page')).toHaveAttribute('data-action', 'play');
}

async function hexLabels(page: Page, limit = 8) {
  return page
    .locator('#miso-play-board .miso-play-label')
    .evaluateAll((els, count) => els.slice(0, count).map((el) => el.textContent ?? ''), limit);
}

async function clickHexByIndex(page: Page, index: number) {
  const point = await page.evaluate((idx) => {
    const group = document.querySelectorAll('#miso-play-board .miso-play-hex')[idx];
    const polygon = group?.querySelector('polygon');
    if (!polygon) return null;
    const rect = polygon.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  }, index);
  expect(point).not.toBeNull();
  if (!point) return;
  await page.mouse.click(point.x, point.y);
}

async function clickHexByLabel(page: Page, label: string) {
  await page.locator('#miso-play-board').scrollIntoViewIfNeeded();
  const point = await page.evaluate((wanted) => {
    const group = [...document.querySelectorAll('#miso-play-board .miso-play-hex')].find(
      (candidate) => candidate.querySelector('.miso-play-label')?.textContent === wanted,
    );
    const polygon = group?.querySelector('polygon');
    if (!polygon) return null;
    const rect = polygon.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  }, label);
  expect(point).not.toBeNull();
  if (!point) return;
  await page.mouse.click(point.x, point.y);
}

async function clickRemapHex(page: Page, index = 0) {
  await page.locator('#misoSvg').scrollIntoViewIfNeeded();
  const point = await page.evaluate((idx) => {
    const group = document.querySelectorAll('#misoSvg .hex-group')[idx];
    const polygon = group?.querySelector('polygon');
    if (!polygon) return null;
    const rect = polygon.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  }, index);
  expect(point).not.toBeNull();
  if (!point) return;
  await page.mouse.click(point.x, point.y);
}

async function firstPlayFill(page: Page) {
  return page.locator('#miso-play-board .miso-play-hex polygon').first().getAttribute('fill');
}

async function playFills(page: Page, limit = 124) {
  return page
    .locator('#miso-play-board .miso-play-hex polygon')
    .evaluateAll((els, count) => els.slice(0, count).map((el) => el.getAttribute('fill') ?? ''), limit);
}

async function playFillByLabel(page: Page, label: string) {
  return page.evaluate((wanted) => {
    const group = [...document.querySelectorAll('#miso-play-board .miso-play-hex')].find(
      (candidate) => candidate.querySelector('.miso-play-label')?.textContent === wanted,
    );
    return group?.querySelector('polygon')?.getAttribute('fill') ?? null;
  }, label);
}

test.describe('MISO prototype', () => {
  test('starts in Play + Music on the 2x2 board', async ({ page }) => {
    await gotoMiso(page);

    await expect(page.locator('#miso-edit-toggle')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#miso-edit-toggle')).toContainText('Edit Keys');
    await expect(page.locator('#mappingTabs [data-mapping-target="notes"]')).toHaveClass(/\bactive\b/);
    await expect(page.locator('#stackTabs [data-stack-topology="2x2"]')).toHaveClass(/\bactive\b/);
    await expect(page.locator('#miso-play-board .miso-play-hex')).toHaveCount(124);
    await expect(page.locator('#miso-remap-root')).toBeHidden();
    await expect(page.locator('[data-context-domain="music"]')).toBeVisible();
    await expect(page.locator('[data-context-domain="qwerty"]')).toBeHidden();
    await expect(page.locator('#miso-play-config')).toContainText('@stack 2x2');
  });

  test('QWERTY Play maps physical keys and keycap clicks to text', async ({ page }) => {
    await gotoMiso(page);
    await page.click('#mappingTabs [data-mapping-target="qwerty"]');

    await expect(page.locator('.miso-page')).toHaveAttribute('data-domain', 'qwerty');
    await expect(page.locator('.miso-text-panel')).toBeVisible();
    await expect(page.locator('[data-context-domain="qwerty"]')).toBeVisible();

    await page.keyboard.press('q');
    await page.keyboard.press('w');
    await expect(page.locator('#miso-text-output')).toHaveValue('qw');

    await page.keyboard.press('Backspace');
    await expect(page.locator('#miso-text-output')).toHaveValue('q');

    await page.keyboard.press('Enter');
    await expect(page.locator('#miso-text-output')).toHaveValue('q\n');

    await clickHexByLabel(page, 'P');
    await expect(page.locator('#miso-text-output')).toHaveValue('q\np');
  });

  test('Typing presets change key layout and key colors', async ({ page }) => {
    await gotoMiso(page);
    await page.click('#mappingTabs [data-mapping-target="qwerty"]');
    await page.click('#qwertyPresetPopover > summary');

    await expect(page.locator('[data-typing-layout="qwerty"]')).toHaveClass(/is-active/);
    await expect(page.locator('[data-typing-color="default"]')).toHaveClass(/is-active/);
    await expect(page.locator('#presetExtras')).toBeHidden();

    const before = await hexLabels(page, 124);
    const qIndex = before.indexOf('Q');
    expect(qIndex).toBeGreaterThanOrEqual(0);

    await page.click('[data-typing-layout="dvorak"]');
    await expect(page.locator('[data-typing-layout="dvorak"]')).toHaveClass(/is-active/);
    await expect.poll(async () => (await hexLabels(page, 124))[qIndex]).toBe("'");

    const fillBefore = await playFillByLabel(page, 'A');
    expect(fillBefore).toMatch(/^var\(--play-seg-/);
    await page.click('[data-typing-color="ocean"]');
    await expect(page.locator('[data-typing-color="ocean"]')).toHaveClass(/is-active/);
    await expect.poll(async () => playFillByLabel(page, 'A')).toBe('#74bfe0');

    await page.click('#miso-edit-toggle');
    await expect(page.locator('#presetExtras')).toBeVisible();
  });

  test('Music Play plays notes and responds to presets and tuning', async ({ page }) => {
    await gotoMiso(page);
    await expect.poll(async () => (await hexLabels(page, 6)).filter(Boolean).length).toBeGreaterThan(0);
    const before = await hexLabels(page, 6);

    await clickHexByIndex(page, 0);
    await expect(page.locator('#miso-readout')).toContainText('Hz');

    await page.click('[data-music-preset="bosanquet"]');
    await expect(page.locator('[data-music-preset="bosanquet"]')).toHaveClass(/\bactive\b/);
    await expect
      .poll(async () => (await hexLabels(page, 6)).join(','))
      .not.toBe(before.join(','));

    await page.click('[data-tuning="31"]');
    await expect(page.locator('[data-tuning="31"]')).toHaveClass(/\bactive\b/);
    await clickHexByIndex(page, 0);
    await expect(page.locator('#miso-readout')).toContainText('31edo');
  });

  test('stack and orientation changes stay in Play', async ({ page }) => {
    await gotoMiso(page);

    await page.click('#miso-orient-popover summary');
    await page.click('#stackTabs [data-stack-topology="1x3"]');
    await expect(page.locator('.miso-page')).toHaveAttribute('data-action', 'play');
    await expect(page.locator('#miso-remap-root')).toBeHidden();
    await expect(page.locator('#miso-play-board .miso-play-hex')).toHaveCount(93);
    await expect(page.locator('#stackTabs [data-stack-topology="1x3"]')).toHaveClass(/\bactive\b/);

    await page.click('#rotTabs [data-stack-rot="60"]');
    await expect(page.locator('#misoOrientSummary')).toContainText('60°');
    await expect(page.locator('.miso-page')).toHaveAttribute('data-action', 'play');
    await expect(page.locator('#miso-play-config')).toContainText('rot=60');
  });

  test('Remap exposes domain-specific controls and shared hardware', async ({ page }) => {
    await gotoMiso(page);
    await page.click('#miso-edit-toggle');

    await expect(page.locator('.miso-page')).toHaveAttribute('data-action', 'remap');
    await expect(page.locator('#miso-edit-toggle')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#miso-edit-toggle')).toContainText('Done');
    await expect(page.locator('#miso-remap-root')).toBeVisible();
    await expect(page.locator('#remapBadge')).toContainText('124 keys');
    await expect(page.locator('.layer-bar')).toBeHidden();
    await expect(page.locator('#miso-remap-actions')).toBeVisible();

    await page.click('#mappingTabs [data-mapping-target="qwerty"]');
    await expect(page.locator('.layer-bar')).toBeVisible();
    await expect(page.locator('#layerTabs .tab-btn')).toHaveCount(4);
    await expect(page.locator('#miso-music-play-controls')).toBeHidden();
    await expect(page.locator('#toggleListen')).toBeVisible();
    await expect(page.locator('#toggleSwapMode')).toBeVisible();

    await page.click('#miso-orient-popover summary');
    await page.click('#stackTabs [data-stack-topology="1x4"]');
    await expect(page.locator('#remapBadge')).toContainText('1x4');
    await expect(page.locator('.miso-page')).toHaveAttribute('data-action', 'remap');
  });

  test('DSL drawer exports unified schema and imports headers/bindings', async ({ page }) => {
    await gotoMiso(page);
    await page.click('#miso-share-btn');
    await expect(page.locator('#miso-dsl-drawer')).toBeVisible();

    const exported = await page.locator('#dslTextarea').inputValue();
    expect(exported).toContain('@mode play');
    expect(exported).toContain('@domain music');
    expect(exported).toContain('@preset wicki-hayden');
    expect(exported).toContain('@tuning 12edo');
    expect(exported).toContain('@stack 2x2');
    expect(exported).toContain('@layer Base');
    expect(exported).toContain('@layer Notes');

    const snippet = [
      '# MISO Keymap v2',
      '@mode play',
      '@domain qwerty',
      '@preset qwerty',
      '@tuning 19edo',
      '@stack 1x3 rot=0 level=auto',
      '@layer Base',
      'T0.12 = Z',
      '@layer Notes',
      'T0.0 = C4',
    ].join('\n');
    await page.locator('#dslTextarea').fill(snippet);
    await page.click('#btnDslImport');
    await page.click('#miso-dsl-close');

    await expect(page.locator('.miso-page')).toHaveAttribute('data-action', 'play');
    await expect(page.locator('.miso-page')).toHaveAttribute('data-domain', 'qwerty');
    await expect(page.locator('#stackTabs [data-stack-topology="1x3"]')).toHaveClass(/\bactive\b/);
    await expect(page.locator('#miso-play-board .miso-play-hex')).toHaveCount(93);

    await page.keyboard.press('z');
    await expect(page.locator('#miso-text-output')).toHaveValue('z');

    await page.click('#mappingTabs [data-mapping-target="notes"]');
    await expect(page.locator('[data-tuning="19"]')).toHaveClass(/\bactive\b/);
    await expect(page.locator('#miso-play-board')).toContainText('C4');
  });

  test('@preset acts as a baseline overridden by @layer lines', async ({ page }) => {
    await gotoMiso(page);
    await page.click('#miso-share-btn');

    const snippet = [
      '@mode remap',
      '@domain music',
      '@preset harmonic-table',
      '@stack 2x2 rot=0 level=auto',
      '@layer Notes',
      'TL.0 = D4',
    ].join('\n');
    await page.locator('#dslTextarea').fill(snippet);
    await page.click('#btnDslImport');
    await page.click('#miso-dsl-close');

    await expect(page.locator('[data-music-preset="harmonic"]')).toHaveClass(/\bactive\b/);
    const labels = await page
      .locator('#miso-play-board .miso-play-label')
      .evaluateAll((els) => els.map((el) => el.textContent ?? ''));
    expect(labels.filter(Boolean).length).toBeGreaterThan(100);
    expect(labels).toContain('D4');
  });

  test('Colors Play renders color mappings and LED animations', async ({ page }) => {
    await gotoMiso(page);
    await page.click('#mappingTabs [data-mapping-target="colors"]');

    await expect(page.locator('.miso-page')).toHaveAttribute('data-domain', 'colors');
    await expect(page.locator('[data-context-domain="colors"]')).toBeVisible();
    await expect(page.locator('[data-context-domain="music"]')).toBeHidden();
    await expect(page.locator('[data-context-domain="qwerty"]')).toBeHidden();
    await expect(page.locator('#miso-play-board .miso-play-hex')).toHaveCount(124);
    await expect(page.locator('[data-color-preset="rainbow"]')).toHaveClass(/\bactive\b/);
    await expect(page.locator('[data-color-animation="static"]')).toHaveClass(/\bactive\b/);

    const initialFill = await firstPlayFill(page);
    expect(initialFill).toMatch(/^#[0-9a-f]{6}$/i);

    await clickHexByIndex(page, 0);
    await expect(page.locator('#miso-readout')).toContainText('TL.0');
    await expect(page.locator('#miso-readout')).toContainText('static');

    await page.click('[data-color-preset="heat"]');
    await expect(page.locator('[data-color-preset="heat"]')).toHaveClass(/\bactive\b/);
    await expect.poll(async () => firstPlayFill(page)).not.toBe(initialFill);

    const beforeAnim = await firstPlayFill(page);
    await page.click('[data-color-animation="rainbow"]');
    await expect(page.locator('[data-color-animation="rainbow"]')).toHaveClass(/\bactive\b/);
    await expect.poll(async () => firstPlayFill(page), { timeout: 3000 }).not.toBe(beforeAnim);

    await page.locator('#miso-color-speed').fill('2');
    await expect(page.locator('#miso-color-speed-readout')).toHaveText('2.0×');
  });

  test('Colors LED Text and Ripple modes update the board and DSL', async ({ page }) => {
    await gotoMiso(page);
    await page.click('#mappingTabs [data-mapping-target="colors"]');

    await page.click('[data-color-animation="text"]');
    await expect(page.locator('#miso-led-text-controls')).toBeVisible();
    await expect(page.locator('[data-color-animation="text"]')).toHaveClass(/\bactive\b/);
    await page.locator('#miso-led-text').fill('MISO');

    const frameA = await playFills(page);
    expect(frameA.every((fill) => /^rgb\(/.test(fill))).toBe(true);
    await expect.poll(async () => (await playFills(page)).join(','), { timeout: 3000 }).not.toBe(frameA.join(','));

    await page.click('[data-led-text-mode="flash"]');
    await expect(page.locator('[data-led-text-mode="flash"]')).toHaveClass(/\bactive\b/);
    await expect
      .poll(async () => new Set(await playFills(page)).size, { timeout: 3000 })
      .toBeGreaterThan(2);

    await page.click('#miso-share-btn');
    await expect(page.locator('#miso-dsl-drawer')).toBeVisible();
    expect(await page.locator('#dslTextarea').inputValue()).toContain('@led flash "MISO"');

    const snippet = [
      '# MISO Keymap v2',
      '@mode play',
      '@domain colors',
      '@preset rainbow',
      '@led marquee "DAW" speed=1.5 fg=#ff0000 bg=#000000',
      '@stack 2x2 rot=0 level=auto',
      '@layer Colors',
      'TL.0 = #ff0000',
    ].join('\n');
    await page.locator('#dslTextarea').fill(snippet);
    await page.click('#btnDslImport');
    await page.click('#miso-dsl-close');

    await expect(page.locator('#miso-led-text')).toHaveValue('DAW');
    await expect(page.locator('[data-color-animation="text"]')).toHaveClass(/\bactive\b/);
    await expect(page.locator('[data-led-text-mode="marquee"]')).toHaveClass(/\bactive\b/);
    await expect(page.locator('#miso-color-speed-readout')).toHaveText('1.5×');

    await page.locator('#miso-color-speed').fill('1');
    await page.click('[data-color-animation="ripple"]');
    await expect(page.locator('#miso-led-text-controls')).toBeHidden();
    await expect(page.locator('[data-color-animation="ripple"]')).toHaveClass(/\bactive\b/);
    const beforeRipple = await playFills(page);
    await clickHexByIndex(page, 0);
    await expect.poll(async () => (await playFills(page)).join(','), { timeout: 2000 }).not.toBe(beforeRipple.join(','));
  });

  test('Typing Play keypress triggers a cooling heat trail', async ({ page }) => {
    await gotoMiso(page);
    await page.click('#mappingTabs [data-mapping-target="qwerty"]');
    await expect.poll(async () => (await hexLabels(page, 124)).join(',')).toContain('Q');

    await page.keyboard.press('q');
    await expect.poll(async () => (await playFillByLabel(page, 'Q')) ?? '').toMatch(/^#[0-9a-f]{6}$/i);
    await expect
      .poll(async () => (await playFillByLabel(page, 'Q')) ?? '', { timeout: 3000 })
      .toMatch(/^var\(--play-seg-/);
  });

  test('Music chord highlights the chord shape on the board', async ({ page }) => {
    await gotoMiso(page);
    await page.click('[data-chord="Cmaj9"]');
    await expect.poll(async () => page.locator('#miso-play-board .miso-chord-line').count()).toBeGreaterThan(0);
    await expect.poll(async () => page.locator('#miso-play-board .miso-play-hex.is-chord').count()).toBeGreaterThan(0);
  });

  test('Colors brightness and extra LED effects animate', async ({ page }) => {
    await gotoMiso(page);
    await page.click('#mappingTabs [data-mapping-target="colors"]');
    await page.click('[data-color-preset="solid"]');
    await expect(page.locator('[data-color-preset="solid"]')).toHaveClass(/\bactive\b/);

    const brightFill = await firstPlayFill(page);
    expect(brightFill).toMatch(/^#[0-9a-f]{6}$/i);
    await page.locator('#miso-color-brightness').fill('0.5');
    await expect(page.locator('#miso-color-brightness-readout')).toHaveText('50%');
    await expect.poll(async () => firstPlayFill(page)).not.toBe(brightFill);

    for (const mode of ['spectrum', 'fire', 'life', 'boot']) {
      await page.click(`[data-color-animation="${mode}"]`);
      await expect(page.locator(`[data-color-animation="${mode}"]`)).toHaveClass(/\bactive\b/);
      const before = await playFills(page);
      await expect
        .poll(async () => (await playFills(page)).join(','), { timeout: 3000 })
        .not.toBe(before.join(','));
    }
  });

  test('Colors Remap assigns palette colors and exports LED animations to DSL', async ({ page }) => {
    await gotoMiso(page);
    await page.click('#mappingTabs [data-mapping-target="colors"]');
    await page.click('#miso-edit-toggle');

    await expect(page.locator('#miso-remap-root')).toBeVisible();
    await expect(page.locator('[data-palette-color]')).toHaveCount(16);
    await expect(page.locator('#paletteTabs')).toBeHidden();

    await page.click('[data-color-preset="heat"]');
    await expect(page.locator('[data-color-preset="heat"]')).toHaveClass(/\bactive\b/);

    await clickRemapHex(page, 0);
    const selectedId = (await page.locator('#inspectorKeyId').textContent())?.trim();
    expect(selectedId).not.toBe('—');

    await page.click('[data-palette-color="#ff9f43"]');
    await expect(page.locator('#labelInput')).toHaveValue('#ff9f43');

    await page.click('[data-color-animation="wave"]');
    await page.locator('#miso-color-speed').fill('1.5');
    await expect(page.locator('#miso-color-speed-readout')).toHaveText('1.5×');

    await page.click('#miso-share-btn');
    await expect(page.locator('#miso-dsl-drawer')).toBeVisible();
    await page.click('#btnDslExportLayer');
    const exported = await page.locator('#dslTextarea').inputValue();
    expect(exported).toContain('@domain colors');
    expect(exported).toContain('@preset custom');
    expect(exported).toContain('@animation wave speed=1.5');
    expect(exported).toContain('@layer Colors');
    expect(exported).toContain('#ff9f43');
  });

  test('colors share URL restores preset, LED animation and color bindings', async ({ page }) => {
    const snippet = [
      '# MISO Keymap v2',
      '@mode play',
      '@domain colors',
      '@preset rainbow',
      '@animation chase speed=2',
      '@stack 2x2 rot=0 level=auto',
      '@layer Colors',
      'TL.0 = #ff0000',
    ].join('\n');
    await page.goto(`/miso/#dsl=${encodeURIComponent(snippet)}`);

    await expect(page.locator('.miso-page')).toHaveAttribute('data-action', 'play');
    await expect(page.locator('.miso-page')).toHaveAttribute('data-domain', 'colors');
    await expect(page.locator('[data-color-preset="rainbow"]')).toHaveClass(/\bactive\b/);
    await expect(page.locator('[data-color-animation="chase"]')).toHaveClass(/\bactive\b/);
    await expect(page.locator('#miso-color-speed-readout')).toHaveText('2.0×');

    await page.click('[data-color-animation="static"]');
    await expect.poll(async () => firstPlayFill(page)).toBe('#ff0000');
  });

  test('share URL restores stack, orientation, mode, domain, tuning and bindings', async ({ page }) => {
    const snippet = [
      '# MISO Keymap v2',
      '@mode remap',
      '@domain qwerty',
      '@preset qwerty',
      '@tuning 19edo',
      '@stack 1x2+1 missing=TL rot=60 level=none',
      '@layer Base',
      'TR.0 = A',
      '@layer Notes',
      'TR.0 = D4',
    ].join('\n');
    await page.goto(`/miso/#dsl=${encodeURIComponent(snippet)}`);

    await expect(page.locator('#miso-remap-root')).toBeVisible();
    await expect(page.locator('.miso-page')).toHaveAttribute('data-action', 'remap');
    await expect(page.locator('.miso-page')).toHaveAttribute('data-domain', 'qwerty');
    await expect(page.locator('#stackTabs [data-stack-topology="1x2+1"]')).toHaveClass(/\bactive\b/);
    await expect(page.locator('#misoOrientSummary')).toContainText('60°');
    await expect(page.locator('#misoOrientSummary')).toContainText('missing TL');
    await expect(page.locator('#remapBadge')).toContainText('1x2+1');

    await page.click('#miso-edit-toggle');
    await page.keyboard.press('a');
    await expect(page.locator('#miso-text-output')).toHaveValue('a');
  });

  test('mobile layout has no horizontal overflow and drawer fits', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoMiso(page);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.locator('#miso-global-bar')).toBeVisible();

    await page.click('#miso-share-btn');
    const drawer = page.locator('.miso-dsl-drawer-panel');
    await expect(drawer).toBeVisible();
    const box = await drawer.boundingBox();
    expect(box).not.toBeNull();
    if (box) expect(box.x + box.width).toBeLessThanOrEqual(390);

    await page.locator('#miso-dsl-close').click();
    await page.click('#mappingTabs [data-mapping-target="colors"]');
    await expect(page.locator('[data-context-domain="colors"]')).toBeVisible();
    const colorsOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(colorsOverflow).toBeLessThanOrEqual(0);
  });
});
