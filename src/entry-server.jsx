import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import GitHubWrapped from './pages/GitHubWrapped';
import Battle from './pages/Battle';

/**
 * Renders public marketing/SEO routes to static HTML at build time.
 */
export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/github-wrapped" element={<GitHubWrapped />} />
        <Route path="/battle" element={<Battle />} />
      </Routes>
    </StaticRouter>
  );
}
