import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { transform } from 'esbuild';
import sharp from 'sharp';

const read = path => readFile(path, 'utf8');
let html = await read('index.html');
const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
const site = new URL(process.env.SITE_URL || canonical);
if (site.protocol !== 'https:' || site.search || site.hash || site.username || site.password) {
  throw new Error('SITE_URL must be a public HTTPS directory URL.');
}
if (!site.pathname.endsWith('/')) site.pathname += '/';
html = html.replaceAll(canonical, site.href);

await rm('dist', { recursive: true, force: true });
for (const dir of ['style', 'script', 'src/imgs', 'src/fonts', 'src/licenses']) {
  await mkdir('dist/' + dir, { recursive: true });
}

// Follow the source order, including shared bindings between deferred scripts.
// CSS stays in style/ so that URLs relative to the stylesheets keep working.
async function bundle(pattern, type, tag) {
  const files = [...html.matchAll(pattern)].map(match => match[1]);
  if (!files.length) throw new Error('Missing ' + type + ' entry points');
  const source = (await Promise.all(files.map(read))).join(type === 'js' ? '\n;\n' : '\n');
  const result = await transform(source, {
    loader: type, minify: true, target: ['es2020', 'safari16'],
    ...(type === 'js' ? { format: 'iife' } : {})
  });
  const id = createHash('sha256').update(result.code).digest('hex').slice(0, 12);
  const name = (type === 'css' ? 'style/' : 'script/') + 'portfolio-' + id + '.' + type;
  await writeFile('dist/' + name, result.code);
  let first = true;
  html = html.replace(pattern, () => {
    if (!first) return '';
    first = false;
    return tag(name);
  });
}

await bundle(/<link rel="stylesheet" href="(style\/[^"]+\.css)">/g, 'css',
  name => '<link rel="stylesheet" href="' + name + '">');
await bundle(/<script src="(script\/[^"]+\.js)" defer><\/script>/g, 'js',
  name => '<script src="' + name + '" defer></script>');

// Publish only frontend assets. Worker code and development files stay out of Pages.
const assets = [
  'icons.svg', 'rey_resume.pdf',
  'imgs/beacon.svg', 'imgs/procject-adventure.png', 'imgs/portfolio.png',
  ...[400, 500, 600, 700].map(weight => 'fonts/kanit-' + weight + '.woff2'),
  ...['kanit', 'lucide', 'remixicon'].map(name => 'licenses/' + name + '.txt')
];
await Promise.all(assets.map(file => copyFile('src/' + file, 'dist/src/' + file)));
// Use the PNG selected in index.html for tabs, independently of the WebP portraits.
const icon = html.match(/<link rel="icon" type="image\/png" href="(src\/imgs\/[^/"]+\.png)">/)?.[1];
if (!icon) throw new Error('Choose a PNG favicon from src/imgs/ in index.html.');
await sharp(icon).resize(64, 64, { fit: 'contain', background: 'transparent' }).png().toFile('dist/src/favicon.png');
await sharp('src/imgs/kurumi.png').webp({ quality: 92, effort: 6 }).toFile('dist/src/imgs/kurumi.webp');
html = html.replace('href="' + icon + '"', 'href="src/favicon.png"')
  .replaceAll('src="src/imgs/kurumi.png"', 'src="src/imgs/kurumi.webp"')
  .replace(/<!--[\s\S]*?-->/g, '').replace(/\n[ \t]+/g, '\n').replace(/\n{2,}/g, '\n');
await writeFile('dist/index.html', html);
await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
  site.href.replaceAll('&', '&amp;') + '</loc></url></urlset>\n');
await writeFile('dist/404.html', (await read('tools/404.html')).replaceAll('{{SITE_URL}}', site.href));
console.log('Built dist/ for ' + site.href);
