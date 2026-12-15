/* ==========================================================================
   app.js — composition root
   Builds the project data, wires the controllers to the DOM and starts them.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Build the domain collection (data rules live in models.js).
  const collection = new ProjectCollection();

  const seedProjects = [
    {
      title: 'Bio Page Server',
      period: '2026 · Web Programming',
      description: 'Node.js + Express + SQLite server that stores meeting requests and renders them as a table.',
      tags: ['node', 'express', 'sql', 'web'],
      year: 2026,
    },
    {
      title: 'Portfolio OOP Refactor',
      period: '2026 · OOP Assignment 2',
      description: 'Project data, filtering and rendering split into Project, ProjectCollection and controller classes.',
      tags: ['javascript', 'oop', 'web'],
      year: 2026,
    },
    {
      title: 'RPS Starter Exercise',
      period: '2026 · Course practice',
      description: 'Rock-paper-scissors practice with DOM event handling and state updates.',
      tags: ['javascript', 'game'],
      year: 2026,
    },
    {
      title: 'Study Planner DB',
      period: '2025 · Database practice',
      description: 'Planner data managed with a relational schema, insert and query exercises.',
      tags: ['sql', 'database'],
      year: 2025,
    },
  ];

  seedProjects.forEach((data) => collection.add(new Project(data)));

  // 2. DOM handles shared by the controllers.
  const els = {
    searchBox: document.getElementById('search-box'),
    tagFilters: document.getElementById('tag-filters'),
    projectList: document.getElementById('project-list'),
    count: document.getElementById('project-count'),
    themeBtn: document.getElementById('theme-btn'),
    greeting: document.getElementById('greeting'),
    clock: document.getElementById('clock'),
  };

  // 3. Compose controllers and start.
  const portfolio = new PortfolioController(els, collection);
  portfolio.init();

  const theme = new ThemeController(els);
  theme.init();

  const clock = new ClockController(els);
  clock.init();

  // Expose for manual console checks (see README "Verification cases").
  window.__portfolio = { collection, portfolio };
});
