// Comments module - optional giscus (GitHub Discussions) widget for SPA post pages

const GISCUS_ORIGIN = 'https://giscus.app';
// Written by giscus' client.js after the GitHub sign-in redirect (?giscus=<session>)
const SESSION_KEY = 'giscus-session';
const REQUIRED = ['repo', 'repoId', 'category', 'categoryId'];

export class Comments {
  /**
   * @param {Object} config
   * @param {string} config.repo - "owner/repo" (public, Discussions enabled, giscus app installed)
   * @param {string} config.repoId - Repository node ID (from giscus.app)
   * @param {string} config.category - Discussion category name
   * @param {string} config.categoryId - Discussion category node ID (from giscus.app)
   * @param {Object} [config.themes] - giscus theme per site theme (default: { light: 'light', dark: 'transparent_dark' })
   * @param {string} [config.inputPosition] - 'top' or 'bottom' (default: 'top')
   * @param {boolean} [config.reactions] - Reactions on the post (default: true)
   */
  constructor(config) {
    this.config = {
      themes: { light: 'light', dark: 'transparent_dark' },
      inputPosition: 'top',
      reactions: true,
      ...config,
    };
  }

  /** Comments are opt-in: null when not configured, or when a required key is missing */
  static create(config) {
    if (!config) return null;
    const missing = REQUIRED.filter(key => !config[key]);
    if (missing.length) {
      console.warn(`Quarkdown: comments disabled, missing config: ${missing.join(', ')}`);
      return null;
    }
    return new Comments(config);
  }

  /** Whether the reader is signed in to giscus (or coming back from sign-in) */
  static isSignedIn() {
    return localStorage.getItem(SESSION_KEY) !== null
      || new URLSearchParams(window.location.search).has('giscus');
  }

  /**
   * Inject the widget into `container`.
   * The term is explicit (not the URL pathname) so trailing slashes or query
   * strings never split a thread; strict mode matches it by hash, not fuzzily.
   */
  mount(container, { term, lang }) {
    container.innerHTML = '';
    const script = document.createElement('script');
    script.src = `${GISCUS_ORIGIN}/client.js`;
    script.async = true;
    script.crossOrigin = 'anonymous';
    Object.assign(script.dataset, {
      repo: this.config.repo,
      repoId: this.config.repoId,
      category: this.config.category,
      categoryId: this.config.categoryId,
      mapping: 'specific',
      term,
      strict: '1',
      reactionsEnabled: this.config.reactions ? '1' : '0',
      emitMetadata: '0',
      inputPosition: this.config.inputPosition,
      theme: this._theme(),
      lang,
      loading: 'lazy',
    });
    container.appendChild(script);
  }

  /** Push the current site theme to an already loaded widget */
  syncTheme() {
    const iframe = document.querySelector('iframe.giscus-frame');
    if (!iframe) return;
    iframe.contentWindow.postMessage({ giscus: { setConfig: { theme: this._theme() } } }, GISCUS_ORIGIN);
  }

  _theme() {
    const site = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    return this.config.themes[site];
  }
}
