# Rey Francisco’s portfolio

The portfolio runs as a static site. For development, open the repository in a local HTTP server such as Live Server. The source page uses local fonts and an SVG sprite, so it works without a CDN. Opening index.html through file:// can prevent the browser from loading the sprite.

## Production build

Use Node.js 22 or later. The Pages workflow uses Node.js 24.

```sh
npm ci --ignore-scripts
npm run build
npm test
```

Serve `dist/` with a local HTTP server to preview the release. Each build recreates that directory, bundles the styles and scripts in page order, encodes the hero as WebP, and copies the public assets. Edit the source files in the repository. Keep `dist/` out of Git.

Tests check the built page’s internal links, case-sensitive asset paths, script syntax, profile data, sharing image, sitemap, and error page.

## GitHub Pages

The expected project URL is [rioreyblue.github.io/resumev2/](https://rioreyblue.github.io/resumev2/). This is the default used for search and link previews.

1. In the repository’s **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**. See [GitHub’s publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
2. Push the source changes and the workflow to `main`. The **Portfolio Pages** workflow builds, tests, and deploys only `dist/`. Pull requests to `main` run the checks without deploying. You can also run the workflow manually on `main`.
3. Check the published home page, résumé download, `#case-energy` deep link, and a missing URL. The custom 404 page should lead back to the portfolio.
4. To request indexing, submit the published `sitemap.xml` in Search Console after verifying ownership. The sitemap lists the single HTML page. Section and case study fragments share its canonical URL.

For a different public address, set the repository Actions variable `SITE_URL` to the full HTTPS base URL, including the project path. Run the workflow again. The build updates the canonical, social metadata, JSON-LD, sitemap, and 404 link together. The same environment variable works locally.

## Contact and assets

The contact form loads Turnstile as the visitor approaches the form. The Worker validates the origin, challenge hostname, and contact action before asking Resend to email the owner. Submitting never opens an email app. The email link and copy button remain available independently.

The Worker deploys separately from GitHub Pages. Run `npx wrangler deploy --config worker/wrangler.toml` after Worker changes. Store `TURNSTILE_SECRET_KEY` and a sending-only `RESEND_API_KEY` as encrypted Worker secrets through Cloudflare or `npx wrangler secret put NAME --config worker/wrangler.toml`. Never serve a directory containing local credentials. Serve only `dist/` for previews.

Resend’s [test sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) only delivers to the account address. Set `FROM_EMAIL` to an address on a verified sending domain for production. Keep `TO_EMAIL` fixed to the owner. For a new site, update `ALLOWED_ORIGIN` (without a path), the Turnstile hostname, and the public endpoint and site key in `script/contacts.js`. Local previews cannot send through the production Worker. The automated tests simulate both providers and send no mail.

The 1200 × 630 link preview lives in `src/imgs/portfolio.png`. The site uses Kanit Latin weights 400–700 from Fontsource 6.0.1 and a subset of Lucide 1.96.0 and Remix Icon 4.9.0 in `src/icons.svg`. The licenses are in `src/licenses/`. Include new public files in the asset list in `tools/build.mjs`.
