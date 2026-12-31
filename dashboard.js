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
  document.querySelectorAll("[data-currency-value]").forEach((element) => {
    element.textContent = window.aurumLocalization.formatCurrency(
      Number(element.dataset.currencyValue),
    );
  });

  const sidebar = document.querySelector("#sidebar");
  const menuToggle = document.querySelector("#menu-toggle");
  const closeButton = document.querySelector("#sidebar-close");
  const backdrop = document.querySelector("#sidebar-backdrop");
  const logoutButton = document.querySelector("#logout-button");
  const pageTitle = document.querySelector("#page-title");
  const dashboardView = document.querySelector("#dashboard-view");
  const placeholderView = document.querySelector("#placeholder-view");
  const placeholderTitle = document.querySelector("#placeholder-title");
  const placeholderCopy = document.querySelector("#placeholder-copy");
  const navigationLinks = document.querySelectorAll(".nav-link[data-view]");
  const viewControls = document.querySelectorAll("[data-view]");
  const mobileLayout = window.matchMedia("(max-width: 760px)");

  document.querySelector("#welcome-username").textContent = username;
  document.querySelector("#profile-username").textContent = username;
  document.querySelector("#profile-avatar").textContent = username.slice(0, 1).toUpperCase();

  const placeholderMessages = {
    inventory: "The inventory workspace is a placeholder in this demo. Sample records are visible on the dashboard.",
    reports: "Reports are a placeholder in this demo. The figures shown on the dashboard are sample data.",
    settings: "Settings are a placeholder in this demo. No account preferences are being changed.",
  };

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
    const message = placeholderMessages[viewName];

    if (!isDashboard && !message) {
      return;
    }

    dashboardView.hidden = !isDashboard;
    placeholderView.hidden = isDashboard;
    pageTitle.textContent = isDashboard
      ? "Dashboard"
      : viewName.charAt(0).toUpperCase() + viewName.slice(1);

    if (!isDashboard) {
      placeholderTitle.textContent = pageTitle.textContent;
      placeholderCopy.textContent = message;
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

  if (dashboardView && placeholderView) {
    viewControls.forEach((control) => {
      control.addEventListener("click", (event) => {
        event.preventDefault();
        showView(control.dataset.view);
      });
    });

    const requestedView = window.location.hash.slice(1);
    if (placeholderMessages[requestedView]) {
      showView(requestedView);
    }
  }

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