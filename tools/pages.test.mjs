import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { posix as path } from 'node:path';
import { Script } from 'node:vm';

const read = file => readFileSync('dist/' + file, 'utf8');
const html = read('index.html');
const canonical = new URL(html.match(/rel="canonical" href="([^"]+)"/)[1]);
const files = new Set(readdirSync('dist', { recursive: true }).map(f => f.replaceAll('\\', '/')));
const css = html.match(/href="(style\/[^"]+\.css)"/)[1];
const js = html.match(/src="(script\/[^"]+\.js)"/)[1];

test('SEO and social preview use the same deployment URL', () => {
  assert.equal(canonical.protocol, 'https:');
  assert.ok(canonical.pathname.endsWith('/'));
  assert.equal(html.match(/property="og:url" content="([^"]+)"/)[1], canonical.href);
  const profile = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(profile.url, canonical.href);
  assert.equal(profile.mainEntity.url, canonical.href);
  assert.equal(profile.mainEntity.name, 'Rey Francisco');
  const preview = new URL(html.match(/property="og:image" content="([^"]+)"/)[1]);
  assert.equal(preview.href, new URL('src/imgs/portfolio.png', canonical).href);
  const png = readFileSync('dist/src/imgs/portfolio.png');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(read('404.html').includes('href="' + canonical.href + '"'));
  assert.ok(read('sitemap.xml').includes('<loc>' + canonical.href + '</loc>'));
});

test('both pages use a small PNG favicon while portraits stay WebP', () => {
  assert.ok(html.includes('rel="icon" type="image/png" href="src/favicon.png"'));
  assert.ok(read('404.html').includes('href="' + canonical.href + 'src/favicon.png"'));
  const icon = readFileSync('dist/src/favicon.png');
  assert.equal(icon.toString('ascii', 1, 4), 'PNG');
  assert.equal(icon.readUInt32BE(16), 64);
  assert.equal(icon.readUInt32BE(20), 64);
  assert.ok(html.includes('src="src/imgs/kurumi.webp"'));
});

test('local files load under a project path with case-sensitive filenames', () => {
  const refs = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)].map(m => m[1]);
  for (const ref of refs) {
    if (/^(?:https:|mailto:|#)/.test(ref)) continue;
    assert.ok(files.has(ref.split('#')[0]), ref);
  }
  for (const [, ref] of read(css).matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    assert.ok(!ref.startsWith('/') && files.has(path.join('style', ref)), ref);
  }
  const sprite = read('src/icons.svg');
  for (const ref of refs.filter(ref => ref.startsWith('src/icons.svg#'))) {
    assert.ok(sprite.includes('id="' + ref.split('#')[1] + '"'), ref);
  }
  assert.ok(sprite.includes('id="blocks"'));
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const ref of refs.filter(ref => ref.startsWith('#'))) {
    assert.ok(ids.includes(ref.slice(1).replace(/^case-/, 'featured-')), ref);
  }
});

test('production is self-contained and excludes the Worker', () => {
  assert.ok(!existsSync('dist/worker'));
  assert.doesNotMatch(html, /<(?:script|img)\b[^>]*src="https?:|<link rel="(?:stylesheet|preload)"[^>]+href="https?:/);
  assert.doesNotMatch(read(css), /@import|https?:\/\//);
  assert.equal(html.match(/<script src=/g).length, 1);
  assert.equal(html.match(/rel="stylesheet"/g).length, 1);
  new Script(read(js));
});

test('contact submits to the Worker and keeps email as a separate manual link', () => {
  assert.doesNotMatch(html, /<form\b[^>]*action="(?:mailto:|http:)/i);
  assert.match(html, /id="contactEmail"\s+href="mailto:/);
  assert.match(html, /class="contact-submit" disabled>Send message/);
  assert.match(read(js), /https:\/\/portfolio-contact-worker\.rioreyblue\.workers\.dev/);
  assert.doesNotMatch(html + read(js), /Open email draft|RESEND_API_KEY|TURNSTILE_SECRET_KEY/);
});

test('initial colors respect the saved choice or the system with storage disabled', () => {
  const init = new Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
  for (const [saved, systemDark, expected] of [
    [{ theme: 'dark', palette: 'iris' }, false, 'dark'],
    [{ theme: 'light' }, true, 'light'],
    [{ theme: 'system' }, true, 'dark'],
    [null, false, 'light']
  ]) {
    const dataset = {};
    init.runInNewContext({
      document: { documentElement: { dataset } },
      localStorage: { getItem(key) {
        if (!saved) throw new Error('Storage disabled');
        return saved[key];
      } },
      matchMedia: () => ({ matches: systemDark })
    });
    assert.equal(dataset.theme, expected);
    assert.equal(dataset.palette, saved?.palette);
  }
});

test('each case study has a repository and a matching career entry', () => {
  const keys = new Set([...html.matchAll(/href="#case-([\w-]+)"/g)].map(m => m[1]));
  assert.ok(keys.size > 0);
  for (const key of keys) {
    const card = html.split('id="featured-' + key + '"')[1].split('</article>')[0];
    assert.match(card, /href="https:\/\/github\.com\/[^/]+\/[^"]+"/);
    assert.ok(html.includes('id="role-' + key + '"'), key);
  }
});
