import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const webDir = resolve(here, '..', '..', 'web');

const html = readFileSync(resolve(webDir, 'index.html'), 'utf8');
const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
const bodyHtml = (bodyMatch ? bodyMatch[1] : html).replace(/<script[\s\S]*?<\/script>/gi, '');
const appCode = readFileSync(resolve(webDir, 'app.js'), 'utf8');

// app.js is a classic browser script with no exports. Evaluate it inside a
// function so every declaration is reachable, then return the API the tests
// need. The DOM comes from the real index.html so DOM helpers get real nodes.
const factory = new Function(
  `${appCode}
  return {
    t,
    apiFetch,
    openExternal,
    fmtRepoDate,
    versionLabel,
    versionOutdated,
    itemOutdated,
    getOutdatedItems,
    sortCatalog,
    getFilteredCatalog,
    brailleHTML,
    setConsoleExpanded,
    toggleConsole,
    applyUITheme,
    setBadgeState,
    storeGet,
    storeSet,
    toast,
    showCyberAlert,
    STORE_KEYS,
    __test: {
      setLang(value) { currentLang = value; },
      setSort(value) { currentMarketplaceSort = value; },
      setFilter(value) { currentMarketplaceFilter = value; },
      setCatalog(value) { currentMarketplaceCatalog = value; },
      setRepoVersions(value) { repoVersions = value; },
    },
  };`,
);

export function loadApp({ hash = '' } = {}) {
  window.history.replaceState(null, '', `/${hash}`);
  document.body.className = 'theme-emerald';
  document.body.innerHTML = bodyHtml;
  return factory.call(window);
}
