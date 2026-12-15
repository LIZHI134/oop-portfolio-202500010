/* ==========================================================================
   models.js — domain objects (OOP)
   Each object owns its own state and the rules that keep that state valid.
   ========================================================================== */

/**
 * A single project entry.
 * State: title, period, description, tags, year.
 * Rule: title and year are required; tags are normalised to lowercase.
 */
class Project {
  constructor({ title, period, description, tags = [], year }) {
    const errors = Project.validate({ title, year });
    if (errors.length > 0) {
      throw new Error(`Invalid project: ${errors.join('; ')}`);
    }
    this._title = title.trim();
    this._period = (period || '').trim();
    this._description = (description || '').trim();
    this._year = Number(year);
    this._tags = (tags || []).map((t) => String(t).trim().toLowerCase()).filter(Boolean);
  }

  static validate({ title, year }) {
    const errors = [];
    if (!title || String(title).trim() === '') {
      errors.push('title must not be empty');
    }
    if (year === undefined || year === null || Number.isNaN(Number(year))) {
      errors.push('year must be a number');
    }
    return errors;
  }

  get title() { return this._title; }
  get period() { return this._period; }
  get description() { return this._description; }
  get tags() { return [...this._tags]; }
  get year() { return this._year; }

  /**
   * Does this project match a free-text keyword and an active tag?
   * @param {string} keyword lowercased search keyword
   * @param {string|null} activeTag lowercased tag or null for "all"
   * @returns {boolean}
   */
  matches(keyword, activeTag) {
    const haystack = `${this._title} ${this._period} ${this._description} ${this._tags.join(' ')}`;
    const matchesKeyword = keyword === '' || haystack.includes(keyword);
    const matchesTag = activeTag === null || this._tags.includes(activeTag);
    return matchesKeyword && matchesTag;
  }

  toCardHTML() {
    const tags = this._tags
      .map((t) => `<span class="tag">#${escapeHTML(t)}</span>`)
      .join('');
    return `
      <article class="project-card">
        <h3>${escapeHTML(this._title)}</h3>
        <p class="project-period">${escapeHTML(this._period)}</p>
        <p class="project-desc">${escapeHTML(this._description)}</p>
        <div class="tag-row">${tags}</div>
      </article>`;
  }
}

/**
 * Ordered collection of projects.
 * Owns the list, guards against invalid duplicates, and answers filtered
 * queries. It does not touch the DOM directly.
 */
class ProjectCollection {
  constructor() {
    this._projects = [];
  }

  add(project) {
    if (!(project instanceof Project)) {
      throw new Error('add() expects a Project instance');
    }
    const duplicate = this._projects.some(
      (p) => p.title.toLowerCase() === project.title.toLowerCase()
    );
    if (duplicate) {
      throw new Error(`Duplicate project: ${project.title}`);
    }
    this._projects.push(project);
    return this;
  }

  getAll() {
    return [...this._projects];
  }

  /**
   * Filter by keyword + tag, then sort newest year first.
   * @param {{keyword?: string, tag?: string|null}} filter
   * @returns {Project[]}
   */
  filter({ keyword = '', tag = null } = {}) {
    const kw = keyword.trim().toLowerCase();
    const activeTag = tag === null ? null : tag.trim().toLowerCase();
    return this._projects
      .filter((p) => p.matches(kw, activeTag))
      .sort((a, b) => b.year - a.year);
  }

  /** All unique tags across the collection, sorted A–Z. */
  allTags() {
    const set = new Set();
    this._projects.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return [...set].sort();
  }

  count() {
    return this._projects.length;
  }
}

/**
 * Small helper: escape text before inserting it into innerHTML.
 * @param {string} value
 * @returns {string}
 */
function escapeHTML(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
