import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const BASE_URL = 'https://gitwrapped.kalpakps.site';
const distDir = path.resolve('dist');
const ssrDir = path.resolve('dist-ssr');
const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
const { render } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);

const ROUTES = [
  {
    path: '/',
    outFile: 'index.html',
    title: 'GitWrapped — Free GitHub Wrapped & Year in Code Visualizer',
    description:
      'Get your free GitHub Wrapped with GitWrapped. Visualize your last 365 days of commits, languages, streaks, developer class, AI roast, and 1v1 Code Battles.',
  },
  {
    path: '/github-wrapped',
    outFile: 'github-wrapped/index.html',
    title: 'GitHub Wrapped 2026 — Rolling 365-Day Recap | GitWrapped',
    description:
      'Generate your GitHub Wrapped 2026 anytime with GitWrapped. Explore rolling 365-day commits, language DNA, streaks, developer class, and AI roast.',
  },
  {
    path: '/battle',
    outFile: 'battle/index.html',
    title: 'GitHub Code Battle — 1v1 Developer Stats Comparison | GitWrapped',
    description:
      'Compare any two GitHub profiles head-to-head with GitWrapped Code Battle. Race commits, pull requests, stars, streaks, and power level over the last 365 days.',
  },
];

function applyRouteMeta(html, route) {
  const canonicalUrl = `${BASE_URL}${route.path}`;
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${route.title}</title>`)
    .replace(
      /<meta name="description" content="[^"]*" \/>/,
      `<meta name="description" content="${route.description}" />`
    )
    .replace(
      /<link rel="canonical" href="[^"]*" \/>/,
      `<link rel="canonical" href="${canonicalUrl}" />`
    )
    .replace(
      /<meta property="og:url" content="[^"]*" \/>/,
      `<meta property="og:url" content="${canonicalUrl}" />`
    )
    .replace(
      /<meta property="og:title" content="[^"]*" \/>/,
      `<meta property="og:title" content="${route.title}" />`
    )
    .replace(
      /<meta property="og:description" content="[^"]*" \/>/,
      `<meta property="og:description" content="${route.description}" />`
    )
    .replace(
      /<meta property="twitter:url" content="[^"]*" \/>/,
      `<meta property="twitter:url" content="${canonicalUrl}" />`
    )
    .replace(
      /<meta property="twitter:title" content="[^"]*" \/>/,
      `<meta property="twitter:title" content="${route.title}" />`
    )
    .replace(
      /<meta property="twitter:description" content="[^"]*" \/>/,
      `<meta property="twitter:description" content="${route.description}" />`
    );
}

for (const route of ROUTES) {
  const appHtml = render(route.path);
  let pageHtml = template.replace('<!--app-html-->', appHtml);
  pageHtml = applyRouteMeta(pageHtml, route);

  const targetPath = path.join(distDir, route.outFile);
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, pageHtml, 'utf-8');
  console.log(`Prerendered ${route.path} -> ${route.outFile}`);
}

fs.rmSync(ssrDir, { recursive: true, force: true });
