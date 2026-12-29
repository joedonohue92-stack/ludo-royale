import { createRoot } from 'react-dom/client';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/yellowtail/400.css';
import '@fontsource/nunito-sans/400.css';
import '@fontsource/nunito-sans/600.css';
import '@fontsource/nunito-sans/700.css';
import '@fontsource/nunito-sans/800.css';
import './index.css';
import './lotus.css';
import { App } from './App';
import { ensureLang, getLang } from './i18n';
import { TOKEN_STORAGE_KEY } from './lib/api';

const container = document.getElementById('root');
if (!container) throw new Error('Root element not found.');

/* Load only the chosen language chunk before the first screen. */
const start = () => createRoot(container).render(<App />);
const initialLang = getLang();
if (initialLang === 'en') start();
else void ensureLang(initialLang).then(start, start);

/* Another tab signed in, signed out or switched account: follow the new token. */
window.addEventListener('storage', (event) => {
  if (event.key === TOKEN_STORAGE_KEY && event.newValue !== event.oldValue) window.location.reload();
});

/* Send a few client errors to the server log so launch problems are visible. */
let errorReportsSent = 0;
function reportClientError(message: string, source: string): void {
  if (errorReportsSent >= 5) return;
  errorReportsSent += 1;
  try {
    void fetch('/api/client-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: String(message).slice(0, 400),
        source: String(source).slice(0, 160),
        page: window.location.pathname
      }),
      keepalive: true
    }).catch(() => undefined);
  } catch {
    // Error reporting must never cause another error.
  }
}
window.addEventListener('error', (event) => {
  reportClientError(
    event.message || 'Script error',
    `${event.filename ?? 'unknown'}:${event.lineno ?? 0}:${event.colno ?? 0}`
  );
});
window.addEventListener('unhandledrejection', (event) => {
  const reason: unknown = event.reason;
  reportClientError(reason instanceof Error ? reason.message : String(reason), 'unhandledrejection');
});

/* Installed phones keep the old build in a service worker cache until it is
   replaced. Reload once when a new worker takes over, and check for a fresh
   worker whenever the app comes back to the foreground. */
if ('serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  let inGame = false;
  let pendingReload = false;
  window.addEventListener('ludo:in-game', (event) => {
    inGame = Boolean((event as CustomEvent<boolean>).detail);
    if (!inGame && pendingReload) window.location.reload();
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    // Never drop a player out of a live game for an update. Apply it after.
    if (inGame) {
      pendingReload = true;
      return;
    }
    reloading = true;
    window.location.reload();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    navigator.serviceWorker
      .getRegistration()
      .then((registration) => registration?.update())
      .catch(() => undefined);
  });
}
