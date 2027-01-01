const DEMO_SESSION_KEY = "aurumDemoUser";

// A valid demo session is required before any dashboard content is initialized.
let loggedInUsername = null;
try {
  loggedInUsername = window.sessionStorage.getItem(DEMO_SESSION_KEY);
} catch {
  loggedInUsername = null;
}

if (!loggedInUsername) {
  window.location.replace("index.html");
} else {
  window.aurumDemoUser = loggedInUsername;
  initializeDashboard(loggedInUsername);
}

function initializeDashboard(username) {
  const sidebar = document.querySelector("#sidebar");
  const menuToggle = document.querySelector("#menu-toggle");
  const closeButton = document.querySelector("#sidebar-close");
  const backdrop = document.querySelector("#sidebar-backdrop");
  const logoutButton = document.querySelector("#logout-button");
  const pageTitle = document.querySelector("#page-title");
  const dashboardView = document.querySelector("#dashboard-view");
  const inventoryView = document.querySelector("#inventory-view");
  const placeholderView = document.querySelector("#placeholder-view");
  const placeholderTitle = document.querySelector("#placeholder-title");
  const placeholderCopy = document.querySelector("#placeholder-copy");
  const inventoryFeedback = document.querySelector("#inventory-feedback");
  const navigationLinks = document.querySelectorAll(".nav-link[data-view]");
  const viewControls = document.querySelectorAll("[data-view]");
  const mobileLayout = window.matchMedia("(max-width: 760px)");
  const numberFormatter = new Intl.NumberFormat(window.aurumLocalization.locale, {
    maximumFractionDigits: 2,
  });

  document.querySelector("#welcome-username").textContent = username;
  document.querySelector("#profile-username").textContent = username;
  document.querySelector("#profile-avatar").textContent = username.slice(0, 1).toUpperCase();

  const placeholderMessages = {
    reports: "Reports are a placeholder in this demo. Inventory figures are calculated from your saved records.",
    settings: "Settings are a placeholder in this demo. No account preferences are being changed.",
  };

  function toFiniteNumber(value) {
    if (value === null || value === undefined || value === "") {
      return null;
    }
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function createInventoryRow(record) {
    record = record && typeof record === "object" ? record : {};
    const row = document.createElement("tr");
    const weight = toFiniteNumber(record.grossWeightGrams ?? record.netWeightGrams);
    const price = toFiniteNumber(record.sellingPrice);
    const cells = [
      { text: record.sku || "—", className: "item-id" },
      { text: record.name || "Untitled item", className: "item-name" },
      { text: record.category || "—", className: "category-label-cell", category: true },
      { text: weight === null ? "—" : `${numberFormatter.format(weight)} g` },
      { text: numberFormatter.format(toFiniteNumber(record.quantity) ?? 0) },
      {
        text: price === null ? "—" : window.aurumLocalization.formatCurrency(price),
        className: "price-column",
      },
    ];

    cells.forEach(({ text, className, category }) => {
      const cell = document.createElement("td");
      if (className) {
        cell.className = className;
      }
      if (category) {
        const label = document.createElement("span");
        label.className = "category-label";
        label.textContent = text;
        cell.append(label);
      } else {
        cell.textContent = text;
      }
      row.append(cell);
    });
    return row;
  }

  function renderInventoryRows(tbody, emptyState, records) {
    tbody.replaceChildren(...records.map(createInventoryRow));
    const isEmpty = records.length === 0;
    tbody.closest("table").hidden = isEmpty;
    emptyState.hidden = !isEmpty;
  }

  function refreshInventory() {
    if (!inventoryView) {
      return;
    }

    let records;
    try {
      records = window.aurumInventoryStorage.readRecords();
    } catch {
      inventoryFeedback.textContent =
        "Saved inventory could not be read. Check this browser's local storage and try again.";
      inventoryFeedback.hidden = false;
      document.querySelector("#total-item-count").textContent = "—";
      document.querySelector("#total-stock-quantity").textContent = "—";
      document.querySelector("#total-inventory-value").textContent = "—";
      document.querySelector("#low-stock-count").textContent = "—";
      document.querySelector("#recent-inventory-body").replaceChildren();
      document.querySelector("#inventory-list-body").replaceChildren();
      document.querySelector("#recent-inventory-empty").hidden = true;
      document.querySelector("#inventory-list-empty").hidden = true;
      document.querySelector("#recent-inventory-body").closest("table").hidden = true;
      document.querySelector("#inventory-list-body").closest("table").hidden = true;
      document.querySelector("#recent-inventory-note").hidden = true;
      document.querySelector("#inventory-list-note").hidden = true;
      return;
    }

    inventoryFeedback.hidden = true;
    const totalStock = records.reduce(
      (sum, record) => sum + (toFiniteNumber(record?.quantity) ?? 0),
      0,
    );
    const totalValue = records.reduce((sum, record) => {
      const price = toFiniteNumber(record?.sellingPrice);
      const quantity = toFiniteNumber(record?.quantity);
      return sum + (price === null || quantity === null ? 0 : price * quantity);
    }, 0);
    const lowStockCount = records.filter((record) => record?.stockStatus === "Low Stock").length;

    document.querySelector("#total-item-count").textContent = numberFormatter.format(records.length);
    document.querySelector("#total-stock-quantity").textContent = numberFormatter.format(totalStock);
    document.querySelector("#total-inventory-value").textContent =
      window.aurumLocalization.formatCurrency(totalValue);
    document.querySelector("#low-stock-count").textContent = numberFormatter.format(lowStockCount);

    renderInventoryRows(
      document.querySelector("#recent-inventory-body"),
      document.querySelector("#recent-inventory-empty"),
      records.slice(-5).reverse(),
    );
    renderInventoryRows(
      document.querySelector("#inventory-list-body"),
      document.querySelector("#inventory-list-empty"),
      records.slice().reverse(),
    );
    document.querySelector("#recent-inventory-note").hidden = records.length === 0;
    document.querySelector("#inventory-list-note").hidden = false;
  }

  function closeSidebar(restoreFocus = false) {
    sidebar.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    backdrop.hidden = true;
    if (restoreFocus && mobileLayout.matches) {
      menuToggle.focus();
    }
  }

  function openSidebar() {
    sidebar.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation");
    backdrop.hidden = false;
    closeButton.focus();
  }

  function showView(viewName) {
    const isDashboard = viewName === "dashboard";
    const isInventory = viewName === "inventory";
    const message = placeholderMessages[viewName];

    if (!isDashboard && !isInventory && !message) {
      return;
    }

    dashboardView.hidden = !isDashboard;
    inventoryView.hidden = !isInventory;
    placeholderView.hidden = isDashboard || isInventory;
    pageTitle.textContent = isDashboard
      ? "Dashboard"
      : viewName.charAt(0).toUpperCase() + viewName.slice(1);

    if (message) {
      placeholderTitle.textContent = pageTitle.textContent;
      placeholderCopy.textContent = message;
    }
    if (isDashboard || isInventory) {
      refreshInventory();
    }

    navigationLinks.forEach((link) => {
      const isActive = link.dataset.view === viewName;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (mobileLayout.matches) {
      closeSidebar();
    }
  }

  if (dashboardView && inventoryView && placeholderView) {
    viewControls.forEach((control) => {
      control.addEventListener("click", (event) => {
        event.preventDefault();
        showView(control.dataset.view);
      });
    });

    const requestedView = window.location.hash.slice(1);
    if (requestedView === "inventory" || placeholderMessages[requestedView]) {
      showView(requestedView);
    }
  }

  refreshInventory();
  window.addEventListener("pageshow", refreshInventory);
  window.addEventListener("storage", (event) => {
    if (event.key === window.aurumInventoryStorage.key || event.key === null) {
      refreshInventory();
    }
  });

  menuToggle.addEventListener("click", () => {
    if (sidebar.classList.contains("is-open")) {
      closeSidebar(true);
    } else {
      openSidebar();
    }
  });

  closeButton.addEventListener("click", () => closeSidebar(true));
  backdrop.addEventListener("click", () => closeSidebar(true));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
      closeSidebar(true);
    }
  });

  mobileLayout.addEventListener("change", (event) => {
    if (!event.matches) {
      closeSidebar();
    }
  });

  logoutButton.addEventListener("click", () => {
    // Remove only the demo identity; no password is stored in the session.
    window.sessionStorage.removeItem(DEMO_SESSION_KEY);
    window.aurumDemoUser = null;
    window.location.replace("index.html");
  });
}