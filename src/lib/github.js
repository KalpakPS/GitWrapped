/**
 * Safely parse a JSON API response, surfacing clear errors if HTML or plain text is returned
 * (for example, when running bare Vite without Cloudflare Pages Functions via `npm run dev`).
 */
async function parseJsonResponse(response, fallbackError) {
  const text = await response.text();
  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('text/html') || text.trimStart().startsWith('<!')) {
    throw new Error(
      'API endpoint returned HTML instead of JSON. Start the local server with "npm run dev" (Wrangler Pages) so /api/* functions are active.'
    );
  }

  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(response.ok ? 'Invalid JSON returned from server' : `${fallbackError} (HTTP ${response.status})`);
    }
  }

  if (!response.ok) {
    throw new Error(data?.error || `${fallbackError} (HTTP ${response.status})`);
  }

  return data;
}

/**
 * Fetch GitHub Wrapped data for a user via Secure Cloudflare Function
 * @param {string} username
 * @returns {Promise<object>} wrappedData
 */
export async function getWrappedData(username, type = 'recap') {
  if (!username) throw new Error('Username is required');

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const response = await fetch(`/api/stats?username=${encodeURIComponent(username)}&type=${encodeURIComponent(type)}&tz=${encodeURIComponent(tz)}`);
  return await parseJsonResponse(response, 'Failed to fetch wrapped data');
}

/**
 * Generate AI Roast or Hype
 * @param {string} username
 * @param {object} stats
 * @param {'roast' | 'hype' | 'battle'} mode
 * @param {object} user1
 * @param {object} user2
 * @returns {Promise<string>} aiMessage
 */
export async function getAIGeneration(username, stats, mode, user1 = null, user2 = null) {
  const response = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, stats, mode, user1, user2 })
  });

  const data = await parseJsonResponse(response, 'Failed to generate AI response');
  return data.message;
}
