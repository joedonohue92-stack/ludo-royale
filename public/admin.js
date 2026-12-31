/* Moderation console. All player text is written with textContent, never as HTML. */
(() => {
  const SESSION_KEY = 'ludo_royale_admin_session';
  const loginForm = document.getElementById('login-form');
  const modUsernameInput = document.getElementById('mod-username');
  const modPasswordInput = document.getElementById('mod-password');
  const tokenInput = document.getElementById('admin-token');
  const tokenLoginBtn = document.getElementById('token-login-btn');
  const loginError = document.getElementById('login-error');
  const consoleSection = document.getElementById('console');
  const whoamiEl = document.getElementById('whoami');
  const statusLine = document.getElementById('status-line');
  const reportsEl = document.getElementById('reports');
  const suspendedEl = document.getElementById('suspended');
  const resultsEl = document.getElementById('search-results');
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  const moderatorsCard = document.getElementById('moderators-card');
  const moderatorsEl = document.getElementById('moderators');
  const moderatorForm = document.getElementById('moderator-form');
  const moderatorUsername = document.getElementById('moderator-username');
  const moderatorPassword = document.getElementById('moderator-password');
  const moderatorError = document.getElementById('moderator-error');
  const refreshBtn = document.getElementById('refresh-btn');
  const signoutBtn = document.getElementById('signout-btn');
  const tabs = [...document.querySelectorAll('.tab')];

  let status = 'open';
  /** { kind: 'root' | 'moderator', token, username? } or null */
  let session = null;
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    session = saved ? JSON.parse(saved) : null;
  } catch {
    session = null;
  }
  if (session && typeof session !== 'object') session = null;
  let busy = false;
  let reloadQueued = false;

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined || value === false) continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = String(value);
      else if (key.startsWith('on') && typeof value === 'function') {
        node.addEventListener(key.slice(2), value);
      } else node.setAttribute(key, value === true ? '' : String(value));
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  function formatDate(ts) {
    if (!ts) return '—';
    return new Date(ts).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  }

  function signOutIfAuthError(error) {
    if (error?.status === 401 || error?.status === 403 || error?.status === 503) {
      clearSession();
      showLogin(error.message);
      return true;
    }
    return false;
  }

  async function adminFetch(path, options = {}) {
    const authHeaders =
      session?.kind === 'root'
        ? { 'x-admin-token': session.token }
        : { Authorization: `Bearer ${session?.token || ''}` };
    const res = await fetch(path, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...authHeaders,
        ...(options.headers || {})
      }
    });
    let data = {};
    try {
      data = await res.json();
    } catch {
      data = {};
    }
    if (!res.ok) {
      const error = new Error(data.error || `Request failed (${res.status}).`);
      error.status = res.status;
      throw error;
    }
    return data;
  }

  function saveSession(next) {
    session = next;
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function clearSession() {
    session = null;
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }

  function showLogin(message = '') {
    consoleSection.hidden = true;
    moderatorsCard.hidden = true;
    moderatorsEl.replaceChildren();
    whoamiEl.textContent = '';
    loginForm.hidden = false;
    loginError.textContent = message;
    (modUsernameInput.value.trim() ? modPasswordInput : modUsernameInput).focus();
  }

  function showConsole() {
    loginForm.hidden = true;
    consoleSection.hidden = false;
  }

  function suspensionPill(profile) {
    if (profile.suspended) {
      return el('span', {
        class: 'pill pill-suspended',
        text: `Suspended until ${formatDate(profile.suspendedUntil)}`
      });
    }
    return null;
  }

  function profileLine(profile) {
    return el(
      'div',
      { class: 'item-meta' },
      `${profile.name} · ${profile.id} · Level ${profile.level} · ${profile.chips.toLocaleString('en-US')} chips · ${profile.games} games`
    );
  }

  function suspendControls(profile, onDone) {
    const days = el('input', {
      class: 'days',
      type: 'number',
      min: 1,
      max: 365,
      value: 3,
      'aria-label': 'Suspension days'
    });
    const reason = el('input', {
      class: 'reason',
      type: 'text',
      maxlength: 120,
      placeholder: 'Reason (shown to the player)',
      'aria-label': 'Suspension reason'
    });
    const msg = el('span', { class: 'error' });
    const wrap = el('div', { class: 'actions' });
    if (profile.suspended) {
      const release = el('button', {
        type: 'button',
        class: 'small secondary',
        text: 'Unsuspend',
        onclick: async () => {
          if (!confirm(`Unsuspend ${profile.name}?`)) return;
          release.disabled = true;
          try {
            await adminFetch(`/api/admin/profiles/${encodeURIComponent(profile.id)}/unsuspend`, {
              method: 'POST',
              body: '{}'
            });
            await onDone();
          } catch (error) {
            msg.textContent = error.message;
            release.disabled = false;
          }
        }
      });
      wrap.append(release, msg);
      return wrap;
    }
    const apply = el('button', {
      type: 'button',
      class: 'small danger',
      text: 'Suspend',
      onclick: async () => {
        if (!confirm(`Suspend ${profile.name} for ${days.value || 3} day(s)? They will be removed from any live game.`)) {
          return;
        }
        apply.disabled = true;
        try {
          await adminFetch(`/api/admin/profiles/${encodeURIComponent(profile.id)}/suspend`, {
            method: 'POST',
            body: JSON.stringify({ days: Number(days.value) || 3, reason: reason.value })
          });
          await onDone();
        } catch (error) {
          msg.textContent = error.message;
          apply.disabled = false;
        }
      }
    });
    wrap.append(days, reason, apply, msg);
    return wrap;
  }

  function profileCard(profile, onDone) {
    return el(
      'div',
      { class: 'item' },
      el(
        'div',
        { class: 'item-head' },
        el('span', { class: 'item-title', text: profile.name }),
        suspensionPill(profile)
      ),
      profileLine(profile),
      profile.suspended && profile.suspensionReason
        ? el('div', { class: 'item-meta', text: `Reason: ${profile.suspensionReason}` })
        : null,
      suspendControls(profile, onDone)
    );
  }

  function reportCard(report, reload) {
    const target = report.target;
    const reporter = report.reporter;
    const card = el('div', { class: 'item' });
    card.append(
      el(
        'div',
        { class: 'item-head' },
        el('span', { class: 'item-title', text: target ? target.name : 'Deleted player' }),
        el('span', { class: `pill pill-${report.status}`, text: report.status })
      ),
      el(
        'div',
        { class: 'item-meta' },
        target
          ? `Target ${target.id} · Level ${target.level} · ${target.games} games`
          : `Target ${report.targetId} (profile deleted)`,
        reporter ? ` · Reported by ${reporter.name} (${reporter.id})` : ` · Reported by ${report.reporterId}`,
        ` · ${formatDate(report.createdAt)}`
      ),
      el('div', { class: 'item-meta', text: `Reason: ${report.reason}` }),
      report.text ? el('div', { class: 'quote', text: report.text }) : null,
      report.gameId || report.messageId
        ? el(
            'div',
            { class: 'item-meta' },
            [report.gameId ? `Game ${report.gameId}` : '', report.messageId ? `Message ${report.messageId}` : '']
              .filter(Boolean)
              .join(' · ')
          )
        : null
    );
    if (report.status === 'open') {
      const row = el('div', { class: 'actions' });
      const resolveBtn = el('button', {
        type: 'button',
        class: 'small',
        text: 'Mark resolved',
        onclick: async () => {
          resolveBtn.disabled = true;
          try {
            await adminFetch(`/api/admin/reports/${encodeURIComponent(report.id)}`, {
              method: 'POST',
              body: JSON.stringify({ action: 'resolve' })
            });
            await reload();
          } catch (error) {
            resolveBtn.disabled = false;
            alert(error.message);
          }
        }
      });
      const dismissBtn = el('button', {
        type: 'button',
        class: 'small secondary',
        text: 'Dismiss',
        onclick: async () => {
          dismissBtn.disabled = true;
          try {
            await adminFetch(`/api/admin/reports/${encodeURIComponent(report.id)}`, {
              method: 'POST',
              body: JSON.stringify({ action: 'dismiss' })
            });
            await reload();
          } catch (error) {
            dismissBtn.disabled = false;
            alert(error.message);
          }
        }
      });
      row.append(resolveBtn, dismissBtn);
      card.append(row);
    }
    if (target && report.status === 'open') {
      card.append(el('div', { class: 'item-meta', text: 'Moderation action on target:' }));
      card.append(suspendControls(target, reload));
    }
    return card;
  }

  async function loadModerators() {
    if (!session || session.kind !== 'root') return;
    try {
      const data = await adminFetch('/api/admin/moderators');
      moderatorsEl.replaceChildren();
      if (!data.moderators.length) {
        moderatorsEl.append(el('div', { class: 'empty', text: 'No moderator accounts yet.' }));
      }
      for (const mod of data.moderators) {
        const removeBtn = el('button', {
          type: 'button',
          class: 'small danger',
          text: 'Remove',
          onclick: async () => {
            if (!confirm(`Remove moderator ${mod.username}? They will be signed out.`)) return;
            removeBtn.disabled = true;
            moderatorError.textContent = '';
            try {
              await adminFetch(`/api/admin/moderators/${encodeURIComponent(mod.id)}`, { method: 'DELETE' });
              await loadModerators();
            } catch (error) {
              removeBtn.disabled = false;
              if (signOutIfAuthError(error)) return;
              moderatorError.textContent = error.message;
            }
          }
        });
        moderatorsEl.append(
          el(
            'div',
            { class: 'item' },
            el('div', { class: 'item-head' }, el('span', { class: 'item-title', text: mod.username }), removeBtn),
            el('div', {
              class: 'item-meta',
              text: `Created ${formatDate(mod.createdAt)} by ${mod.createdBy} · Last sign-in ${
                mod.lastLoginAt ? formatDate(mod.lastLoginAt) : 'never'
              }`
            })
          )
        );
      }
    } catch (error) {
      if (signOutIfAuthError(error)) return;
      moderatorError.textContent = error.message;
    }
  }

  async function load() {
    if (!session) return;
    if (busy) {
      reloadQueued = true;
      return;
    }
    busy = true;
    statusLine.textContent = 'Loading…';
    try {
      const data = await adminFetch(`/api/admin/overview?status=${encodeURIComponent(status)}`);
      const actor = data.actor || { name: 'admin token', root: true };
      whoamiEl.textContent = actor.root ? 'Signed in with admin token' : `Signed in as ${actor.name}`;
      moderatorsCard.hidden = !actor.root;
      document.getElementById('count-open').textContent = String(data.counts.open ?? 0);
      document.getElementById('count-resolved').textContent = String(data.counts.resolved ?? 0);
      document.getElementById('count-dismissed').textContent = String(data.counts.dismissed ?? 0);
      for (const tab of tabs) tab.classList.toggle('active', tab.dataset.status === status);
      reportsEl.replaceChildren();
      if (!data.reports.length) reportsEl.append(el('div', { class: 'empty', text: 'No reports in this view.' }));
      for (const report of data.reports) reportsEl.append(reportCard(report, load));
      suspendedEl.replaceChildren();
      if (!data.suspended.length) suspendedEl.append(el('div', { class: 'empty', text: 'No players are suspended.' }));
      for (const profile of data.suspended) suspendedEl.append(profileCard(profile, load));
      statusLine.textContent = `Updated ${new Date().toLocaleTimeString('en-US')}. Chip checkout is ${data.testCheckout ? 'ON' : 'OFF'}.`;
      if (actor.root) void loadModerators();
    } catch (error) {
      statusLine.textContent = error.message;
      // Only an auth failure signs the moderator out. Keep the session on other errors.
      signOutIfAuthError(error);
    } finally {
      busy = false;
      if (reloadQueued) {
        reloadQueued = false;
        void load();
      }
    }
  }

  async function moderatorLogin() {
    const username = modUsernameInput.value.trim();
    const password = modPasswordInput.value;
    loginError.textContent = '';
    if (!username || !password) {
      loginError.textContent = 'Enter your moderator username and password.';
      return;
    }
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }
      if (!res.ok) throw new Error(data.error || 'Could not sign in.');
      saveSession({ kind: 'moderator', token: data.token, username: data.username });
      modPasswordInput.value = '';
      showConsole();
      await load();
    } catch (error) {
      loginError.textContent = error.message;
      modPasswordInput.focus();
    }
  }

  function tokenLogin() {
    const token = tokenInput.value.trim();
    if (!token) {
      loginError.textContent = 'Enter the admin token.';
      tokenInput.focus();
      return;
    }
    saveSession({ kind: 'root', token });
    tokenInput.value = '';
    loginError.textContent = '';
    showConsole();
    void load();
  }

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (modUsernameInput.value.trim() || modPasswordInput.value) void moderatorLogin();
    else if (tokenInput.value.trim()) tokenLogin();
    else {
      loginError.textContent = 'Enter your moderator username and password, or the admin token.';
      modUsernameInput.focus();
    }
  });

  tokenLoginBtn.addEventListener('click', tokenLogin);

  moderatorForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    moderatorError.textContent = '';
    const username = moderatorUsername.value.trim();
    const password = moderatorPassword.value;
    try {
      await adminFetch('/api/admin/moderators', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      moderatorUsername.value = '';
      moderatorPassword.value = '';
      await loadModerators();
    } catch (error) {
      moderatorError.textContent = error.message;
    }
  });

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      status = tab.dataset.status || 'open';
      void load();
    });
  }

  refreshBtn.addEventListener('click', () => void load());
  signoutBtn.addEventListener('click', () => {
    const current = session;
    clearSession();
    if (current?.kind === 'moderator') {
      void fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${current.token}` }
      }).catch(() => undefined);
    }
    searchInput.value = '';
    resultsEl.replaceChildren();
    moderatorError.textContent = '';
    showLogin();
  });

  searchForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const query = searchInput.value.trim();
    resultsEl.replaceChildren(el('div', { class: 'empty', text: 'Searching…' }));
    try {
      const data = await adminFetch(`/api/admin/profiles?q=${encodeURIComponent(query)}`);
      resultsEl.replaceChildren();
      if (!data.profiles.length) resultsEl.append(el('div', { class: 'empty', text: 'No players found.' }));
      for (const profile of data.profiles) resultsEl.append(profileCard(profile, load));
    } catch (error) {
      resultsEl.replaceChildren(el('div', { class: 'error', text: error.message }));
    }
  });

  function consoleFormFocused() {
    const active = document.activeElement;
    return Boolean(
      active &&
        consoleSection.contains(active) &&
        (active.tagName === 'INPUT' || active.tagName === 'SELECT' || active.tagName === 'TEXTAREA')
    );
  }

  setInterval(() => {
    if (
      session &&
      !busy &&
      !consoleSection.hidden &&
      document.visibilityState === 'visible' &&
      !consoleFormFocused()
    ) {
      void load();
    }
  }, 20_000);

  if (session) {
    showConsole();
    void load();
  } else {
    showLogin();
  }
})();
