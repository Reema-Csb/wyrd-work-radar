# Wyrd — Work Radar

A redesigned production workspace for teams managing multiple client jobs. Work Radar helps a team understand what needs attention, what is waiting, and where to act next.

## Live Demo & GitHub Repository

**Live Demo:** https://reema-csb.github.io/wyrd-work-radar/

**GitHub Repository:** https://github.com/Reema-Csb/wyrd-work-radar

## Overview

The original All Work screen presented jobs in a conventional table. This redesign makes the screen an action-oriented workspace, prioritising risk, ownership and client context.

The interface is built with HTML, CSS and vanilla JavaScript and uses the supplied JSON data.

## The three questions this screen answers

1. **What needs attention first?** Overdue, urgent and blocked work is surfaced near the top.
2. **What is waiting, and on whom?** Client-review and blocked work are easier to identify.
3. **Where is the workload concentrated?** Summary metrics, client context and job ownership help reveal workload and responsibility.

## Design decisions

### What I removed

- The original dense, unprioritised presentation as the primary way to understand the workload.
- Repetitive visual emphasis that made every job appear equally important.

### What I grouped

- Key workload metrics into a compact summary area.
- High-attention work into a dedicated attention section.
- Search, status, client and priority controls into a single filtering area.

### What I moved

- Important workload signals above the job list, so users can understand the state of work before scanning individual rows.
- Filtering and search controls closer to the work they affect.
- Theme switching into an accessible, persistent control.

### Why

A person opening the workspace at 10am should not have to inspect 50 rows to understand what is late, blocked or urgent. The redesigned hierarchy puts the most actionable information first while preserving access to the full job list.

## Functionality

- Real data loaded from the supplied JSON files.
- Search across job and client information.
- Filters for status, client and priority.
- Sorting options.
- Reset filters.
- Light and dark themes.
- Empty-results state.
- Responsive layout for smaller screens.

## Data and testing

The original dataset contains 50 work items. The supplied `today` field is used as the reference date for due-date calculations.

Testing included:
- Original dataset and summary counts.
- Searching for a known job.
- Status filtering.
- Theme switching.
- Resetting filters.
- Empty search results.
- Mobile viewport.
- A temporary 5× workload test using 250 generated records. The test file was removed afterward; the original dataset remains unchanged.

## Technology

- HTML
- CSS
- Vanilla JavaScript
- JSON
- Git and GitHub

## Run locally

No package installation is required.

1. Clone this repository.
2. Open a terminal in the project folder.
3. Run:

```bash
py -m http.server 8000
```

4. Visit `http://localhost:8000`.

## AI assistance

AI assistance was used during development for implementation guidance, debugging and documentation. Design decisions, integration, testing and final verification were reviewed as part of the project.

## Project structure

```text
wyrd-work-radar/
├── data/
│   ├── people-and-clients.json
│   └── work-items.json
├── docs/
├── app.js
├── index.html
├── styles.css
└── README.md
```