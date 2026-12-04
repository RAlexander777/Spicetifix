import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { loadApp } from './harness.js';

let app;

function jsonResponse(data, { ok = true, status = 200 } = {}) {
  return { ok, status, json: async () => data };
}

beforeEach(() => {
  app = loadApp();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('i18n helpers', () => {
  it('falls back to the key when translations are not loaded', () => {
    expect(app.t('status_ready')).toBe('status_ready');
  });
});

describe('version helpers', () => {
  it('formats repository dates and ignores invalid ones', () => {
    expect(app.fmtRepoDate('')).toBe('');
    expect(app.fmtRepoDate('not-a-date')).toBe('');
    app.__test.setLang('en');
    const formatted = app.fmtRepoDate('2026-01-05T12:00:00Z');
    expect(formatted).not.toBe('');
    expect(formatted).toContain('2026');
  });

  it('prefers the release tag over the last-updated date', () => {
    expect(app.versionLabel({ tag: 'v1.7.9', updated_at: '2026-01-05T12:00:00Z' })).toBe('v1.7.9');
    expect(app.versionLabel({ tag: '', updated_at: '2026-01-05T12:00:00Z' })).not.toBe('');
    expect(app.versionLabel()).toBe('');
  });

  it('compares versions by tag first and by date as a fallback', () => {
    expect(app.versionOutdated(null, { tag: '1.0' })).toBe(false);
    expect(app.versionOutdated({ tag: '1.0' }, { tag: '1.0' })).toBe(false);
    expect(app.versionOutdated({ tag: '1.0' }, { tag: '1.1' })).toBe(true);
    expect(app.versionOutdated(
      { updated_at: '2026-01-01T00:00:00Z' },
      { updated_at: '2026-02-01T00:00:00Z' },
    )).toBe(true);
    expect(app.versionOutdated({ updated_at: '2026-02-01T00:00:00Z' }, { updated_at: '2026-01-01T00:00:00Z' })).toBe(false);
  });

  it('flags installed extensions with a newer release, but never apps or missing installs', () => {
    app.__test.setRepoVersions({ 'user/ext': { tag: '2.0' } });
    const meta = { tag: '1.0' };

    expect(app.itemOutdated({ installed: true, type: 'ext', user: 'user', repo: 'ext', meta })).toBe(true);
    expect(app.itemOutdated({ installed: false, type: 'ext', user: 'user', repo: 'ext', meta })).toBe(false);
    expect(app.itemOutdated({ installed: true, type: 'app', user: 'user', repo: 'ext', meta })).toBe(false);
    expect(app.itemOutdated(null)).toBe(false);
  });

  it('returns only the outdated catalog entries', () => {
    app.__test.setRepoVersions({ 'u/r': { tag: '2.0' } });
    app.__test.setCatalog([
      { installed: true, type: 'ext', user: 'u', repo: 'r', meta: { tag: '1.0' } },
      { installed: true, type: 'ext', user: 'u', repo: 'other', meta: { tag: '9.0' } },
    ]);
    expect(app.getOutdatedItems()).toHaveLength(1);
  });
});

describe('marketplace sorting and filtering', () => {
  const catalog = [
    { title: 'Bravo', stars: 10, updated_at: '2026-01-01', installed: false, type: 'ext', description: 'b' },
    { title: 'Alpha', stars: 30, updated_at: '2026-03-01', installed: true, type: 'ext', description: 'a', user: 'u', repo: 'r', meta: { tag: '1.0' } },
    { title: 'Charlie', stars: 20, updated_at: '2026-02-01', installed: false, type: 'theme', description: 'c' },
  ];

  beforeEach(() => {
    app.__test.setCatalog(catalog);
    app.__test.setFilter('all');
    app.__test.setSort('relevance');
  });

  it('keeps the catalog order for relevance sorting', () => {
    expect(app.sortCatalog(catalog).map(i => i.title)).toEqual(['Bravo', 'Alpha', 'Charlie']);
  });

  it('sortCatalog does not mutate the input array', () => {
    const copy = catalog.slice();
    app.__test.setSort('name');
    app.sortCatalog(copy);
    expect(copy.map(i => i.title)).toEqual(['Bravo', 'Alpha', 'Charlie']);
  });

  it('sorts by name, stars and last update', () => {
    app.__test.setSort('name');
    expect(app.sortCatalog(catalog).map(i => i.title)).toEqual(['Alpha', 'Bravo', 'Charlie']);

    app.__test.setSort('stars');
    expect(app.sortCatalog(catalog).map(i => i.title)).toEqual(['Alpha', 'Charlie', 'Bravo']);

    app.__test.setSort('updated');
    expect(app.sortCatalog(catalog).map(i => i.title)).toEqual(['Alpha', 'Charlie', 'Bravo']);
  });

  it('filters by installed state', () => {
    app.__test.setFilter('installed');
    expect(app.getFilteredCatalog().map(i => i.title)).toEqual(['Alpha']);
  });

  it('searches title, description and author', () => {
    const input = document.getElementById('mp-search-input');
    input.value = 'charlie';
    expect(app.getFilteredCatalog().map(i => i.title)).toEqual(['Charlie']);

    input.value = 'a';
    expect(app.getFilteredCatalog()).toHaveLength(3);

    input.value = '';
    expect(app.getFilteredCatalog()).toHaveLength(3);
  });
});

describe('DOM helpers', () => {
  it('escapes the suffix when building braille spinners', () => {
    expect(app.brailleHTML()).toBe('<span class="braille" data-suffix=""></span>');
    expect(app.brailleHTML('a"b&c')).toBe('<span class="braille" data-suffix="a&quot;b&amp;c"></span>');
  });

  it('expands and collapses the console panel', () => {
    const panel = document.getElementById('console-panel');
    const toggle = document.getElementById('btn-toggle-console');

    app.setConsoleExpanded(true);
    expect(panel.classList.contains('is-expanded')).toBe(true);
    expect(panel.classList.contains('is-collapsed')).toBe(false);
    expect(document.body.classList.contains('has-console-expanded')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    app.setConsoleExpanded(false);
    expect(panel.classList.contains('is-collapsed')).toBe(true);
    expect(document.body.classList.contains('has-console-expanded')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('toggleConsole flips the expanded state', () => {
    const panel = document.getElementById('console-panel');
    expect(panel.classList.contains('is-collapsed')).toBe(true);
    app.toggleConsole();
    expect(panel.classList.contains('is-expanded')).toBe(true);
    app.toggleConsole();
    expect(panel.classList.contains('is-collapsed')).toBe(true);
  });

  it('applies a UI theme to the body and the selector', () => {
    app.applyUITheme('dracula');
    expect(document.body.className).toBe('theme-dracula');
    expect(document.getElementById('ui-theme-select').value).toBe('dracula');
  });

  it('updates the status badge text and classes', () => {
    const badge = document.getElementById('system-badge');
    app.setBadgeState(false, 'READY', 'badge badge-online');
    expect(badge.textContent).toBe('READY');
    expect(badge.className).toBe('badge badge-online');
    expect(badge.dataset.suffix).toBeUndefined();
  });

  it('uses the braille spinner while the badge is spinning', () => {
    vi.useFakeTimers();
    const badge = document.getElementById('system-badge');
    app.setBadgeState(true, 'CONNECTING', 'badge badge-connecting');
    expect(badge.classList.contains('braille')).toBe(true);
    expect(badge.dataset.suffix).toBe('CONNECTING');
  });
});

describe('local storage helpers', () => {
  it('round-trips values and survives storage errors', () => {
    app.storeSet(app.STORE_KEYS.filter, 'updates');
    expect(app.storeGet(app.STORE_KEYS.filter)).toBe('updates');

    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('nope'); });
    expect(app.storeGet('any')).toBeNull();
    spy.mockRestore();
  });
});

describe('API helpers', () => {
  it('rejects non-http external URLs without calling the API', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await app.openExternal('javascript:alert(1)');
    await app.openExternal('file:///C:/secret.txt');

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('opens http(s) URLs through the sidecar', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ status: 'ok' }));
    vi.stubGlobal('fetch', fetchMock);

    await app.openExternal('https://example.com');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [endpoint, options] = fetchMock.mock.calls[0];
    expect(endpoint).toBe('/api/open/external');
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({ url: 'https://example.com' });
  });

  it('sends the bearer token from the URL hash', async () => {
    app = loadApp({ hash: '#token=secret-token' });
    const fetchMock = vi.fn(async () => jsonResponse({ status: 'ok' }));
    vi.stubGlobal('fetch', fetchMock);

    await app.apiFetch('/api/status');

    expect(fetchMock.mock.calls[0][1].headers['X-Auth-Token']).toBe('secret-token');
  });

  it('returns parsed data on success and surfaces API errors', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ status: 'ok' })));
    await expect(app.apiFetch('/api/status')).resolves.toEqual({ status: 'ok' });

    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ error: 'boom' }, { ok: false, status: 500 })));
    await expect(app.apiFetch('/api/status')).resolves.toEqual({ error: 'boom' });
  });

  it('returns null when the network fails', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    await expect(app.apiFetch('/api/status')).resolves.toBeNull();
  });
});

describe('dialogs', () => {
  it('falls back to window.confirm when SweetAlert is not available', () => {
    delete window.Swal;
    const onConfirm = vi.fn();
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    app.showCyberAlert('Title', 'Text', 'Yes', 'Cancel', onConfirm);

    expect(window.confirm).toHaveBeenCalled();
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('does not run the action when the fallback is cancelled', () => {
    delete window.Swal;
    const onConfirm = vi.fn();
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    app.showCyberAlert('Title', 'Text', 'Yes', 'Cancel', onConfirm);

    expect(onConfirm).not.toHaveBeenCalled();
  });
});
