import { z } from 'zod'
import { getGame, incrementGameClickCount } from '../../repositories/games'
import { getGameDeepLink } from '../../../shared/utils/game-launch'

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function scriptString(value: string) {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
}

function renderLauncherPage(
  title: string,
  deepLink: string,
  fallbackUrl: string,
) {
  const safeTitle = escapeHtml(title)
  const safeFallback = escapeHtml(fallbackUrl)
  const safeDeepLink = escapeHtml(deepLink)

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <meta name="color-scheme" content="dark light">
    <title>Launching ${safeTitle}</title>
    <style>
      :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, sans-serif; }
      * { box-sizing: border-box; }
      body { display: grid; min-height: 100vh; margin: 0; place-items: center; background: radial-gradient(circle at 50% 20%, #25314d, #10131a 52%); color: #f7f8fb; }
      main { width: min(92vw, 460px); padding: 32px; border: 1px solid #ffffff22; border-radius: 24px; background: #171b24e8; box-shadow: 0 24px 70px #0008; text-align: center; }
      .spinner { width: 38px; height: 38px; margin: 0 auto 20px; border: 3px solid #ffffff24; border-top-color: #7da7ff; border-radius: 50%; animation: spin .8s linear infinite; }
      h1 { margin: 0; font-size: 24px; line-height: 1.2; }
      p { margin: 12px 0 0; color: #b4bbca; font-size: 14px; line-height: 1.6; }
      nav { display: flex; justify-content: center; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
      a { padding: 10px 15px; border: 1px solid #ffffff24; border-radius: 999px; color: #fff; font-size: 13px; font-weight: 700; text-decoration: none; }
      a:first-child { border-color: #7da7ff; background: #7da7ff; color: #10131a; }
      @keyframes spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .spinner { animation: none; border-top-color: #7da7ff; } }
    </style>
  </head>
  <body>
    <main>
      <div class="spinner" aria-hidden="true"></div>
      <h1>Launching ${safeTitle}</h1>
      <p>Opening the installed game client. If nothing happens, the website opens automatically.</p>
      <nav>
        <a href="${safeDeepLink}">Try again</a>
        <a href="${safeFallback}">Open website</a>
      </nav>
    </main>
    <script>
      const deepLink = ${scriptString(deepLink)};
      const fallbackUrl = ${scriptString(fallbackUrl)};
      let cancelled = false;
      const cancelFallback = () => { cancelled = true; };
      window.addEventListener('pagehide', cancelFallback, { once: true });
      window.addEventListener('blur', cancelFallback, { once: true });
      window.setTimeout(() => {
        if (!cancelled && document.visibilityState === 'visible') {
          window.location.replace(fallbackUrl);
        }
      }, 1400);
      window.location.replace(deepLink);
    </script>
  </body>
</html>`
}

export default defineEventHandler(async (event) => {
  const id = z.uuid().parse(getRouterParam(event, 'id'))
  let game
  try {
    game = await getGame(id)
    if (!game) {
      throw createError({ status: 404, statusText: 'Game not found.' })
    }
    const clickCount = await incrementGameClickCount(id)
    if (clickCount === null) {
      throw createError({ status: 404, statusText: 'Game not found.' })
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    throwDatabaseUnavailable(error)
  }

  const deepLink = getGameDeepLink(game)
  setResponseHeader(event, 'Cache-Control', 'no-store')

  if (!deepLink) {
    return sendRedirect(event, game.sourceUrl, 302)
  }

  setResponseHeader(event, 'Content-Type', 'text/html; charset=utf-8')
  return renderLauncherPage(game.title, deepLink, game.sourceUrl)
})
