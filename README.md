# OOP Portfolio — Assignment 2 (객체지향프로그래밍 과제2)

**Student:** LISHENGYUAN · **Student ID:** 202500010 · **Section:** 수12금3

A personal portfolio refactored from the Assignment 1 baseline into an
object-oriented JavaScript structure. The project list, free-text search and
tag filtering are driven by classes that own their own state and validation
rules. Plain HTML/CSS/JS only — no framework, no database.

## 1. How to run

No build step and no install are required:

1. Clone / open this repository.
2. Open `index.html` in a browser, or serve it locally:
   ```bash
   # any static server, for example:
   npx serve .
   ```
3. The project cards render from the seed data in `js/app.js`. Type in the
   search box or click a tag button to filter.

## 2. What was improved and why

**Before (Assignment 1 baseline):** the page mixed data, DOM access and event
logic in one flat `script.js`. Project/skill items were hard-coded in HTML;
the only filter walked every `<li>` in the DOM. There was no separate place
that owned "the list of projects" or its rules.

**After (this repository):** the portfolio is split into a domain layer and a
presentation layer:

- `Project` — one project entry, its state and its validity rules.
- `ProjectCollection` — the ordered list, duplicate guard, and filtered/sorted queries.
- `PortfolioController` — current filter state and DOM rendering.
- `ThemeController`, `ClockController` — independent stateful widgets.

Improvement target: **project/activity content management + search/tag filter**
(assignment example 1 and 3). It is easier to add a new project (one entry in
the seed array) or change the filtering rule, and the data no longer lives in
the markup.

## 3. Objects, responsibilities and collaboration

| Object | Owns (state) | Responsible for (actions) |
| --- | --- | --- |
| `Project` | title, period, description, tags, year | Validating required fields; normalising tags; answering "does it match this keyword/tag?"; producing its card HTML |
| `ProjectCollection` | ordered array of `Project` | Adding projects without duplicates; running keyword+tag filters; sorting newest year first; collecting all unique tags |
| `PortfolioController` | current `keyword` and `activeTag` | Reading input events; asking the collection for filtered results; rendering cards, count and active tag; highlighting the selected tag |
| `ThemeController` | dark/light theme | Applying the theme class and persisting it to `localStorage` |
| `ClockController` | greeting + clock timer | Updating greeting and time every second |

**One request end-to-end (example: typing a search keyword):**

1. The `input` event reaches `PortfolioController`.
2. The controller updates its `keyword` state and calls `render()`.
3. `render()` asks `ProjectCollection.filter({keyword, tag})`.
4. The collection delegates each match check to `Project.matches()`, then sorts by year.
5. The controller turns the resulting `Project` objects into card HTML and updates the count text.

The collection never touches the DOM; the controller never writes SQL or
re-implements tag validation.

## 4. OOP concepts applied

- **Encapsulation:** each class keeps its state private (e.g. `Project._tags`,
  `PortfolioController.state`) and exposes only the behaviour other objects need.
- **Responsibility separation:** data rules (`Project`, `ProjectCollection`)
  are separate from rendering (`PortfolioController`).
- **Rules inside the object:** invalid data is rejected at construction
  (`Project.validate`), and duplicates are rejected by the collection.
- **Composition root:** `js/app.js` builds the collection, injects it into the
  controller and starts the widgets; the classes do not create their own DOM
  dependencies.

Inheritance and interfaces were **not** required here; the design uses small
collaborating classes instead of a deep hierarchy. That keeps the portfolio
easy to read, at the cost of less reuse across unrelated widget types.

## 5. Rules kept in the code

- A project with an empty title or a non-numeric year is rejected when
  `new Project(...)` is constructed (error thrown instead of saving bad data).
- A duplicate project title (case-insensitive) is rejected by the collection.
- Tags are normalised to lowercase before matching and rendering.
- Search is a keyword match over title, description and tags; an empty
  keyword shows everything. Clearing the box restores the original list.
- Selecting "All" resets the active tag; switching tag filters does not
  mutate the underlying project data.
- All user-supplied text is escaped before insertion into `innerHTML`
  (`escapeHTML` in `models.js`).

## 6. Verification cases

Open the browser console; the built objects are exposed as
`window.__portfolio = { collection, portfolio }`.

| # | Case | Input / action | Expected result | Checked |
| --- | --- | --- | --- | --- |
| 1 | Normal operation | Load the page | All seed projects render, newest year first; count shows "Showing 4 of 4". | ✔ |
| 2 | Keyword search | Type `server` in the search box | The "Bio Page Server" project matches (title/period/description/tags); count updates. | ✔ |
| 3 | Tag filter | Click the `#sql` tag | Only SQL-tagged projects show; active tag is highlighted. | ✔ |
| 4 | Filter reset | Clear the search box; choose "All" | Original full list returns; underlying data unchanged. | ✔ |
| 5 | Empty result | Search a keyword that matches nothing, e.g. `zzzz` | Empty-state message appears; no broken cards. | ✔ |
| 6 | Validation rule | Console: `new Project({title:'', year:2026})` | Throws "title must not be empty"; invalid project is not added. | ✔ |
| 7 | Duplicate rule | Console: `collection.add(new Project(seed duplicate))` | Throws "Duplicate project: ..."; list keeps valid entries. | ✔ |
| 8 | State isolation | Filter one tag, then another | Each project's data is untouched; only the controller's active tag changes. | ✔ |

## 7. File layout

```
oop-portfolio-202500010/
├── index.html            # Page structure and DOM handles
├── css/styles.css        # Layout, cards, tags, dark mode
└── js/
    ├── models.js         # Project, ProjectCollection, escapeHTML
    ├── portfolio.js      # PortfolioController, ThemeController, ClockController
    └── app.js            # Seed data + composition root
```

## 8. Limits and trade-offs

- The seed data lives in `app.js`; a CMS or JSON file could be loaded later,
  but that was not required for this assignment.
- Filtering is client-side only, so it suits a small portfolio, not a large
  dataset.
- No test framework is included; verification is the manual/console cases in
  section 6 plus the rendered page.

## Reference

Baseline HTML/CSS/JS structure follows the course Assignment 1 starter
(portfolio bio page). External references: MDN documentation on ES6 classes,
`localStorage` and DOM events.
