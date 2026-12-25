
const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const PRIORITY_ORDER = {
  urgent: 4,
  high: 3,
  normal: 2,
  low: 1,
};

let allItems = [];
let referenceDate = "";
let allClients = [];
let currentSort = "risk";

const elements = {
  subtitle: document.getElementById("subtitle"),
  todayLabel: document.getElementById("today-label"),
  overdueCount: document.getElementById("overdue-count"),
  blockedCount: document.getElementById("blocked-count"),
  urgentCount: document.getElementById("urgent-count"),
  totalCount: document.getElementById("total-count"),
  clientCount: document.getElementById("client-count"),
  attentionList: document.getElementById("attention-list"),
  attentionCaption: document.getElementById("attention-caption"),
  workTotal: document.getElementById("work-total"),
  rows: document.getElementById("rows"),
  resultsCount: document.getElementById("results-count"),
  emptyState: document.getElementById("empty-state"),
  search: document.getElementById("search-input"),
  status: document.getElementById("status-filter"),
  client: document.getElementById("client-filter"),
  priority: document.getElementById("priority-filter"),
  sort: document.getElementById("sort-filter"),
  reset: document.getElementById("reset-filters"),
  emptyReset: document.getElementById("empty-reset"),
  themeToggle: document.getElementById("theme-toggle"),
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function formatDue(iso) {
  const [, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

function isOverdue(item) {
  return item.status !== "done" && item.due < referenceDate;
}

function isToday(item) {
  return item.status !== "done" && item.due === referenceDate;
}

function getRiskScore(item) {
  let score = 0;

  if (isOverdue(item)) score += 100;
  if (item.status === "blocked") score += 80;
  if (item.priority === "urgent") score += 60;
  if (item.status === "client_review") score += 40;
  if (item.priority === "high") score += 20;

  return score;
}

function formatReferenceDate(iso) {
  const [, month, day, year] = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/) || [];
  return `${day} ${MONTHS[Number(month) - 1]} ${year}`;
}

function renderStatus(status) {
  const label = STATUS_LABELS[status] || status;

  return `
    <span class="status ${escapeHtml(status)}">
      ${escapeHtml(label)}
    </span>
  `;
}

function renderPriority(priority) {
  return `
    <span class="priority ${escapeHtml(priority)}">
      ${escapeHtml(priority)}
    </span>
  `;
}

function renderRow(item) {
  const overdue = isOverdue(item);
  const today = isToday(item);

  let dueClass = "";

  if (overdue) dueClass = "overdue";
  else if (today) dueClass = "today";

  const dueLabel = overdue
    ? `${formatDue(item.due)} · Late`
    : today
      ? `${formatDue(item.due)} · Today`
      : formatDue(item.due);

  return `
    <tr class="${item.status === "done" ? "is-done" : ""}">
      <td>
        <span class="job-id">${escapeHtml(item.id)}</span>
      </td>

      <td>
        <span class="job-title">${escapeHtml(item.title)}</span>
        <span class="job-brand">${escapeHtml(item.brand)} · ${escapeHtml(item.type)}</span>
      </td>

      <td>
        <span class="client-name">${escapeHtml(item.client)}</span>
      </td>

      <td>${renderStatus(item.status)}</td>

      <td>${renderPriority(item.priority)}</td>

      <td>
        <span class="owner-list">${item.owners.map(escapeHtml).join(" · ")}</span>
      </td>

      <td>
        <span class="due-date ${dueClass}">
          ${escapeHtml(dueLabel)}
        </span>
      </td>
    </tr>
  `;
}

function renderAttentionCard(item) {
  const overdue = isOverdue(item);

  let tag = "High priority";
  let tagClass = "urgent";
  let markerClass = "urgent";

  if (overdue) {
    tag = "Overdue";
    tagClass = "";
    markerClass = "";
  } else if (item.status === "blocked") {
    tag = "Blocked";
    tagClass = "blocked";
    markerClass = "blocked";
  } else if (item.status === "client_review") {
    tag = "With client";
    tagClass = "blocked";
    markerClass = "blocked";
  } else if (item.priority === "urgent") {
    tag = "Urgent";
    tagClass = "urgent";
    markerClass = "urgent";
  }

  return `
    <article class="attention-card">
      <span class="attention-marker ${markerClass}"></span>

      <div class="attention-copy">
        <div class="attention-title">
          ${escapeHtml(item.id)} · ${escapeHtml(item.title)}
        </div>

        <div class="attention-meta">
          ${escapeHtml(item.client)} · ${escapeHtml(item.status === "client_review"
            ? "Waiting on client"
            : item.status === "blocked"
              ? "Blocked · Needs follow-up"
              : STATUS_LABELS[item.status])}
        </div>
      </div>

      <span class="attention-tag ${tagClass}">
        ${tag}
      </span>
    </article>
  `;
}

function renderMetrics() {
  const activeItems = allItems.filter((item) => item.status !== "done");

  const overdue = activeItems.filter(isOverdue).length;
  const blocked = activeItems.filter((item) => item.status === "blocked").length;
  const urgent = activeItems.filter((item) => item.priority === "urgent").length;

  elements.overdueCount.textContent = overdue;
  elements.blockedCount.textContent = blocked;
  elements.urgentCount.textContent = urgent;
  elements.totalCount.textContent = allItems.length;
  elements.clientCount.textContent = `Across ${allClients.length} clients`;

  elements.subtitle.textContent =
    `${allItems.length} jobs across ${allClients.length} clients · Reference date ${formatDue(referenceDate)}`;

  elements.todayLabel.textContent = formatReferenceDate(referenceDate).toUpperCase();

  elements.workTotal.textContent = `${allItems.length} ITEMS`;
}

function renderAttention() {
  const attentionItems = allItems
    .filter((item) => item.status !== "done")
    .filter((item) =>
      isOverdue(item) ||
      item.status === "blocked" ||
      item.priority === "urgent" ||
      item.status === "client_review"
    )
    .sort((a, b) => getRiskScore(b) - getRiskScore(a) || a.due.localeCompare(b.due))
    .slice(0, 6);

  const clientWaiting = allItems.filter(
    (item) => item.status === "client_review"
  ).length;

  const blocked = allItems.filter(
    (item) => item.status === "blocked"
  ).length;

  elements.attentionCaption.textContent =
    `${clientWaiting} with client · ${blocked} blocked`;

  elements.attentionList.innerHTML = attentionItems.length
    ? attentionItems.map(renderAttentionCard).join("")
    : `<p class="loading-message">Nothing needs attention right now. Nice work.</p>`;
}

function renderNavigation() {
  const clientLinks = document.getElementById("client-links");

  clientLinks.innerHTML = allClients.map((client) => `
    <a class="nav-link" href="#" data-client="${escapeHtml(client)}">
      <span class="client-dot"></span>
      <span>${escapeHtml(client)}</span>
    </a>
  `).join("");

  const clientFilter = elements.client;

  clientFilter.innerHTML = `
    <option value="all">All clients</option>
    ${allClients.map((client) => `
      <option value="${escapeHtml(client)}">${escapeHtml(client)}</option>
    `).join("")}
  `;

  clientLinks.querySelectorAll("[data-client]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      elements.client.value = link.dataset.client;
      renderTable();
      document.querySelector(".work-section").scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  });
}

function getFilteredItems() {
  const searchTerm = elements.search.value.trim().toLowerCase();
  const status = elements.status.value;
  const client = elements.client.value;
  const priority = elements.priority.value;

  let filtered = allItems.filter((item) => {
    const searchable = [
      item.id,
      item.title,
      item.client,
      item.brand,
      item.type,
      item.status,
      item.priority,
      ...item.owners,
    ].join(" ").toLowerCase();

    const matchesSearch = !searchTerm || searchable.includes(searchTerm);
    const matchesStatus = status === "all" || item.status === status;
    const matchesClient = client === "all" || item.client === client;
    const matchesPriority = priority === "all" || item.priority === priority;

    return matchesSearch && matchesStatus && matchesClient && matchesPriority;
  });

  const sorters = {
    risk: (a, b) =>
      getRiskScore(b) - getRiskScore(a) ||
      a.due.localeCompare(b.due),

    due: (a, b) =>
      a.due.localeCompare(b.due),

    priority: (a, b) =>
      PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority] ||
      a.due.localeCompare(b.due),

    client: (a, b) =>
      a.client.localeCompare(b.client) ||
      a.due.localeCompare(b.due),
  };

  filtered.sort(sorters[currentSort] || sorters.risk);

  return filtered;
}

function renderTable() {
  const filtered = getFilteredItems();

  elements.rows.innerHTML = filtered.map(renderRow).join("");
  elements.resultsCount.textContent =
    `Showing ${filtered.length} of ${allItems.length} work items`;

  elements.emptyState.hidden = filtered.length !== 0;
}

function resetFilters() {
  elements.search.value = "";
  elements.status.value = "all";
  elements.client.value = "all";
  elements.priority.value = "all";
  elements.sort.value = "risk";

  currentSort = "risk";

  renderTable();
}

function setupControls() {
  elements.search.addEventListener("input", renderTable);
  elements.status.addEventListener("change", renderTable);
  elements.client.addEventListener("change", renderTable);
  elements.priority.addEventListener("change", renderTable);

  elements.sort.addEventListener("change", () => {
    currentSort = elements.sort.value;
    renderTable();
  });

  elements.reset.addEventListener("click", resetFilters);
  elements.emptyReset.addEventListener("click", resetFilters);

  elements.themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark-theme");

    elements.themeToggle.textContent = isDark ? "☀" : "◐";
    elements.themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );

    try {
      localStorage.setItem("wyrd-theme", isDark ? "dark" : "light");
    } catch {
      // Theme switching still works if browser storage is unavailable.
    }
  });

  try {
    const savedTheme = localStorage.getItem("wyrd-theme");

    if (savedTheme === "dark") {
      document.body.classList.add("dark-theme");
      elements.themeToggle.textContent = "☀";
      elements.themeToggle.setAttribute("aria-label", "Switch to light theme");
    }
  } catch {
    // Use the default light theme if browser storage is unavailable.
  }
}

async function main() {
  try {
    const [workResponse, peopleResponse] = await Promise.all([
      fetch("data/work-items.json"),
      fetch("data/people-and-clients.json"),
    ]);

    if (!workResponse.ok || !peopleResponse.ok) {
      throw new Error("Could not load one or more data files.");
    }

    const workData = await workResponse.json();
    const peopleData = await peopleResponse.json();

    referenceDate = workData.today;
    allItems = workData.items;
    allClients = peopleData.clients.map((client) => client.name);

    renderMetrics();
    renderAttention();
    renderNavigation();
    setupControls();
    renderTable();

  } catch (error) {
    console.error("Work Radar loading error:", error);

    elements.attentionList.innerHTML = `
      <p class="loading-message">
        We couldn't load the work data. Check that both JSON files are available in the data folder.
      </p>
    `;

    elements.resultsCount.textContent = "Unable to load work items.";
  }
}

// Mobile sidebar navigation
function setupMobileNavigation() {
  const menuButton = document.getElementById("mobile-menu-button");
  const sidebar = document.getElementById("mobile-sidebar");
  const overlay = document.getElementById("sidebar-overlay");

  if (!menuButton || !sidebar || !overlay) {
    console.error("Mobile navigation elements not found.");
    return;
  }

  function closeMobileMenu() {
    sidebar.classList.remove("is-open");
    overlay.classList.remove("is-visible");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation menu");
    document.body.style.overflow = "";
  }

  function toggleMobileMenu() {
    const isOpen = sidebar.classList.toggle("is-open");
    overlay.classList.toggle("is-visible", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  menuButton.addEventListener("click", toggleMobileMenu);
  overlay.addEventListener("click", closeMobileMenu);

  sidebar.addEventListener("click", (event) => {
    if (event.target.closest("a, button")) {
      closeMobileMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMobileMenu();
  });
}


main();
