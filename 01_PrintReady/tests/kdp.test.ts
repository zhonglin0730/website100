import test from 'node:test';
import assert from 'node:assert/strict';
import { paperbackLayer } from '../src/lib/cover-layer.ts';
import { readFile } from 'node:fs/promises';
import { calculateKdpCover, KDP_PAPERS, KDP_TRIMS, type KdpInput, type Paper } from '../src/lib/kdp.ts';
import { publishedRoutes, tools } from '../src/config/site.ts';

const book: KdpInput = { binding: 'paperback', paper: 'white', pages: 200, trimWidth: 6, trimHeight: 9 };
const close = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

test('6 by 9 white 200 pages uses full precision through pixel rounding', () => {
  const result = calculateKdpCover(book);
  assert.deepEqual(result.errors, []);
  assert.equal(result.spineTextAllowed, true);
  const cover = result.paperback!;
  close(cover.spineIn, 0.4504);
  close(cover.widthIn, 12.7004);
  close(cover.heightIn, 9.25);
  close(cover.spineMm, 0.4504 * 25.4);
  close(cover.widthMm, 12.7004 * 25.4);
  close(cover.heightMm, 9.25 * 25.4);
  assert.equal(cover.pixelWidth, 3811);
  assert.equal(cover.pixelHeight, 2775);
  assert.equal(cover.frontAreaIn2, 54);
  close(cover.frontAreaMm2, 54 * 25.4 ** 2);
});

test('5 by 8 cream 300 pages includes both 5 inch panels, spine and bleed', () => {
  const cover = calculateKdpCover({ ...book, paper: 'cream', pages: 300, trimWidth: 5, trimHeight: 8 }).paperback!;
  close(cover.spineIn, 0.75);
  close(cover.widthIn, 11);
  close(cover.heightIn, 8.25);
  assert.deepEqual([cover.pixelWidth, cover.pixelHeight], [3300, 2475]);
});

test('all paper choices use the supplied inch factors', () => {
  for (const [paper, factor] of [['white', 0.002252], ['cream', 0.0025], ['premium', 0.002347], ['standard', 0.002252]] as const) {
    close(calculateKdpCover({ ...book, paper }).paperback!.spineIn, 200 * factor);
  }
});

test('pixel ceiling compensates only for machine precision at whole-pixel boundaries', () => {
  const cover = calculateKdpCover({ ...book, paper: 'cream', pages: 48, trimWidth: 5, trimHeight: 8 }).paperback!;
  close(cover.widthIn, 10.37);
  assert.equal(cover.pixelWidth, 3111);
  const fractional = calculateKdpCover({ ...book, paper: 'cream', pages: 48, trimWidth: 5.00001, trimHeight: 8 }).paperback!;
  assert.equal(fractional.pixelWidth, 3112);
});

test('paperback page minimum and maximum boundaries are inclusive', () => {
  for (const paper of Object.keys(KDP_PAPERS) as Paper[]) {
    const { min, max } = KDP_PAPERS[paper];
    for (const pages of [min, max]) assert.ok(calculateKdpCover({ ...book, paper, pages }).paperback);
    const low = calculateKdpCover({ ...book, paper, pages: min - 1 });
    assert.equal(low.paperback, null);
    assert.equal(low.pageCountValid, false);
    assert.match(low.errors.join(' '), /Below minimum/);
    const high = calculateKdpCover({ ...book, paper, pages: max + 1 });
    assert.equal(high.paperback, null);
    assert.match(high.errors.join(' '), /Above maximum/);
  }
});

test('both special tall trims apply lower white, cream and premium maxima', () => {
  for (const trimHeight of [10.12, 11.69]) {
    for (const [paper, max] of [['white', 780], ['cream', 730], ['premium', 780]] as const) {
      const input = { ...book, paper, trimWidth: 8.27, trimHeight, pages: max };
      assert.ok(calculateKdpCover(input).paperback);
      assert.deepEqual(calculateKdpCover(input).pageRange, { min: 24, max });
      assert.equal(calculateKdpCover({ ...input, pages: max + 1 }).paperback, null);
    }
  }
  assert.equal(calculateKdpCover({ ...book, trimWidth: 8.25, trimHeight: 11 }).pageRange!.max, 828);
});

test('standard color supports 8.27 by 10.12 but is unavailable for 8.27 by 11.69', () => {
  for (const pages of [72, 600]) {
    const supported = calculateKdpCover({ ...book, paper: 'standard', trimWidth: 8.27, trimHeight: 10.12, pages });
    assert.deepEqual(supported.errors, []);
    assert.ok(supported.paperback);
    assert.deepEqual(supported.pageRange, { min: 72, max: 600 });
    const unavailable = calculateKdpCover({ ...book, paper: 'standard', trimWidth: 8.27, trimHeight: 11.69, pages });
    assert.match(unavailable.errors.join(' '), /Standard color.*8\.27.*11\.69/);
    assert.equal(unavailable.paperback, null);
    assert.equal(unavailable.pageRange, null);
    assert.equal(unavailable.pageCountValid, false);
  }
  for (const pages of [71, 601]) {
    assert.equal(calculateKdpCover({ ...book, paper: 'standard', trimWidth: 8.27, trimHeight: 10.12, pages }).paperback, null);
  }
});

test('only paperback trims present in Print Options mark their page range as listed', () => {
  const listed = [[5, 8], [4.06, 7.17], [4.13, 6.81], [4.41, 6.85], [5, 7.4], [5.04, 7.17],
    [5.83, 8.27], [5.98, 8.58], [5.98, 8.94], [7.17, 10.12], [7.17, 8.11], [8.27, 10.12], [8.27, 11.69]];
  for (const [trimWidth, trimHeight] of listed) {
    for (const paper of Object.keys(KDP_PAPERS) as Paper[]) {
      if (paper === 'standard' && trimWidth === 8.27 && trimHeight === 11.69) continue;
      const result = calculateKdpCover({ ...book, paper, trimWidth, trimHeight });
      assert.deepEqual(result.errors, []);
      assert.equal(result.pageRangeListed, true);
      const { min, max } = KDP_PAPERS[paper];
      let maximum: number = max;
      if (trimWidth === 8.27 && paper !== 'standard') maximum = paper === 'cream' ? 730 : 780;
      assert.deepEqual(result.pageRange, { min, max: maximum });
    }
  }
  const unlisted = [[5.25, 8], [5.5, 8.5], [6, 9], [6.14, 9.21], [7, 10], [8, 10], [8.25, 11], [8.5, 11],
    [4, 6], [8.5, 11.69], [6.1234, 9.1234], [5.01, 8], [8.27, 10.13]];
  for (const [trimWidth, trimHeight] of unlisted) {
    for (const paper of Object.keys(KDP_PAPERS) as Paper[]) {
      const result = calculateKdpCover({ ...book, paper, trimWidth, trimHeight });
      assert.deepEqual(result.errors, []);
      assert.ok(result.paperback);
      assert.equal(result.pageRangeListed, false);
      assert.deepEqual(result.pageRange, { min: KDP_PAPERS[paper].min, max: KDP_PAPERS[paper].max });
    }
  }
  for (const [width, height] of unlisted.slice(0, 8)) {
    assert.ok(KDP_TRIMS.some(trim => trim.width === width && trim.height === height), `${width} x ${height} preset retained`);
  }
});

test('spine text threshold is 79 pages', () => {
  for (const pages of [78, 79, 80]) assert.equal(calculateKdpCover({ ...book, pages }).spineTextAllowed, pages >= 79);
});

test('invalid numeric page counts never produce measurements', () => {
  for (const pages of [0, -1, 200.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    const result = calculateKdpCover({ ...book, pages });
    assert.equal(result.paperback, null);
    assert.equal(result.pageCountValid, false);
    assert.match(result.errors.join(' '), /positive whole/);
  }
});

test('custom paperback trims validate the stated ranges without early rounding', () => {
  for (const [trimWidth, trimHeight] of [[4, 6], [8.5, 11.69], [6.1234, 9.1234]]) {
    const result = calculateKdpCover({ ...book, trimWidth, trimHeight });
    assert.deepEqual(result.errors, []);
    close(result.paperback!.widthIn, 0.25 + trimWidth * 2 + 0.4504);
  }
  for (const [trimWidth, trimHeight] of [[3.99, 6], [8.51, 9], [6, 5.99], [6, 11.7], [NaN, 9], [6, Infinity]]) {
    const result = calculateKdpCover({ ...book, trimWidth, trimHeight });
    assert.equal(result.paperback, null);
    assert.match(result.errors.join(' '), /Custom trim out of range/);
  }
});

test('hardcover validates pages and each supported trim without computing dimensions', () => {
  const trims = KDP_TRIMS.filter(trim => trim.hardcover);
  assert.equal(trims.length, 5);
  for (const trim of trims) {
    for (const paper of ['white', 'cream', 'premium'] as const) {
      for (const pages of [75, 550]) {
        const result = calculateKdpCover({ ...book, binding: 'hardcover', paper, pages, trimWidth: trim.width, trimHeight: trim.height });
        assert.deepEqual(result.errors, []);
        assert.equal(result.pageCountValid, true);
        assert.deepEqual(result.pageRange, { min: 75, max: 550 });
        assert.equal(result.pageRangeListed, true);
        assert.equal(result.paperback, null);
        assert.equal(result.spineTextAllowed, null);
      }
    }
  }
  for (const pages of [74, 551]) assert.equal(calculateKdpCover({ ...book, binding: 'hardcover', pages }).pageCountValid, false);
});

test('hardcover standard color and unsupported trim have explicit errors', () => {
  assert.match(calculateKdpCover({ ...book, binding: 'hardcover', paper: 'standard' }).errors.join(' '), /Standard color is not allowed/);
  assert.match(calculateKdpCover({ ...book, binding: 'hardcover', trimWidth: 5, trimHeight: 8 }).errors.join(' '), /supported hardcover trim/);
});

test('unknown paper and binding cannot fall back to an invented formula', () => {
  assert.equal(calculateKdpCover({ ...book, paper: 'groundwood' as Paper }).paperback, null);
  assert.equal(calculateKdpCover({ ...book, paper: 'toString' as Paper }).paperback, null);
  assert.equal(calculateKdpCover({ ...book, binding: 'spiral' as KdpInput['binding'] }).paperback, null);
});

test('new pages reuse the SEO layout, route list, navigation, home and guide index', async () => {
  for (const route of ['/tools/kdp-spine-calculator/', '/guides/kdp-cover-size-bleed/']) assert.ok(publishedRoutes.includes(route));
  assert.ok(tools.some(tool => tool.state === 'live' && tool.href === '/tools/kdp-spine-calculator/'));
  const source = (file: string) => readFile(new URL(`../${file}`, import.meta.url), 'utf8');
  assert.match(await source('src/layouts/SiteLayout.astro'), /href="\/tools\/kdp-spine-calculator\/"/);
  assert.match(await source('src/pages/index.astro'), /href="\/guides\/kdp-cover-size-bleed\/"/);
  assert.match(await source('src/pages/guides/index.astro'), /'kdp-cover-size-bleed'/);
  const page = await source('src/pages/tools/kdp-spine-calculator.astro');
  assert.match(page, /<SiteLayout pageType="WebApplication"/);
  for (const topic of ['G201953020', 'G201834180', 'GDTKFJPNQCBTMRV6']) assert.ok(page.includes(topic));
  const guide = await source('src/pages/guides/kdp-cover-size-bleed.md');
  assert.match(guide, /layout: ..\/..\/layouts\/ArticleLayout.astro/);
  for (const copy of [page, guide]) {
    assert.ok(copy.includes('The current table omits its page range'));
    assert.ok(copy.includes('general range based on the 5 × 8 in limits'));
    assert.ok(copy.includes('unavailable at 8.27 × 11.69 in'));
  }
  const controller = await source('src/scripts/kdp-calculator.ts');
  assert.ok(controller.includes("KDP's Print Options table doesn't list a range for this trim"));
  assert.ok(controller.includes("result.pageRangeListed ? 'listed' : 'general'"));
});

test('paperback guide uses physical units and unrounded spine inside the bleed',()=>{
  const layout = paperbackLayer(calculateKdpCover({...book,trimWidth:6,trimHeight:9,pages:200,paper:'white'}).paperback!);
  assert.match(layout,/width="12.7004in" height="9.25in" viewBox="0 0 12700.4 9250"/);
  assert.match(layout,/x="6125" y="125" width="450.4" height="9000"/);
});
