/* ==========================================================================
   portfolio.js — presentation layer (OOP)
   PortfolioController owns the DOM elements it renders into and the current
   filter state. It delegates data rules to ProjectCollection / Project.
   ========================================================================== */

class PortfolioController {
  /**
   * @param {Object} els  DOM element handles
   * @param {ProjectCollection} collection
   */
  constructor(els, collection) {
    this.els = els;
    this.collection = collection;
    this.state = { keyword: '', activeTag: null };
  }

  /** Wire up search box and tag buttons. */
  init() {
    this.els.searchBox.addEventListener('input', (event) => {
      this.state.keyword = event.target.value;
      this.render();
    });

    this.els.tagFilters.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-tag]');
      if (!button) return;
      const tag = button.dataset.tag;
      this.state.activeTag = tag === 'all' ? null : tag;
      this.render();
    });

    this.renderTags();
    this.render();
  }

  renderTags() {
    const tags = this.collection.allTags();
    const buttons = ['all', ...tags]
      .map((tag) => {
        const label = tag === 'all' ? 'All' : `#${tag}`;
        return `<button type="button" data-tag="${escapeHTML(tag)}">${label}</button>`;
      })
      .join('');
    this.els.tagFilters.innerHTML = buttons;
  }

  render() {
    const results = this.collection.filter(this.state);
    this.renderProjects(results);
    this.renderCount(results.length);
    this.highlightActiveTag();
  }

  renderProjects(results) {
    if (results.length === 0) {
      this.els.projectList.innerHTML =
        '<p class="empty-state">No projects match the current filter. Clear the search or choose another tag.</p>';
      return;
    }
    this.els.projectList.innerHTML = results.map((p) => p.toCardHTML()).join('');
  }

  renderCount(shown) {
    this.els.count.textContent =
      `Showing ${shown} of ${this.collection.count()} project(s).`;
  }

  highlightActiveTag() {
    const buttons = this.els.tagFilters.querySelectorAll('button[data-tag]');
    buttons.forEach((btn) => {
      const tag = btn.dataset.tag;
      const isActive = (this.state.activeTag === null && tag === 'all')
        || this.state.activeTag === tag;
      btn.classList.toggle('active', isActive);
    });
  }
}

/**
 * Theme controller: owns the dark/light state and persists it to localStorage.
 */
class ThemeController {
  /**
   * @param {Object} els
   * @param {string} storageKey
   */
  constructor(els, storageKey = 'portfolio-theme') {
    this.els = els;
    this.storageKey = storageKey;
  }

  init() {
    const saved = localStorage.getItem(this.storageKey) || 'light';
    this.apply(saved);
    this.els.themeBtn.addEventListener('click', () => {
      const next = document.body.classList.contains('dark') ? 'light' : 'dark';
      this.apply(next);
      localStorage.setItem(this.storageKey, next);
    });
  }

  apply(theme) {
    const dark = theme === 'dark';
    document.body.classList.toggle('dark', dark);
    this.els.themeBtn.textContent = dark ? 'Light mode' : 'Dark mode';
  }
}

/**
 * Clock controller: owns greeting + clock ticking.
 */
class ClockController {
  /** @param {Object} els */
  constructor(els) {
    this.els = els;
    this._timer = null;
  }

  init() {
    this._render();
    this._timer = setInterval(() => this._render(), 1000);
  }

  _render() {
    const now = new Date();
    const hour = now.getHours();
    this.els.greeting.textContent =
      hour < 12 ? 'Good morning!' : hour < 18 ? 'Good afternoon!' : 'Good evening!';
    this.els.clock.textContent = this._format(now);
  }

  _format(date) {
    const two = (n) => String(n).padStart(2, '0');
    return `${two(date.getHours())}:${two(date.getMinutes())}:${two(date.getSeconds())}`;
  }
}
