// Pestañas persistentes para volver a ventanas sin perder su estado.
export function renderMinimizedWindows() {
  return `
    <nav class="minimized-windows" id="minimized-windows" aria-label="Ventanas minimizadas" hidden>
      <ul class="minimized-windows-list" id="minimized-windows-list"></ul>
      <p class="minimized-windows-status" id="minimized-windows-status" role="status" aria-live="polite"></p>
    </nav>
  `;
}

export function initializeMinimizedWindows(app) {
  const shelf = app.querySelector("#minimized-windows");
  const list = app.querySelector("#minimized-windows-list");
  const status = app.querySelector("#minimized-windows-status");

  if (!shelf || !list || !status) {
    throw new Error("No se pudo inicializar la barra de ventanas minimizadas.");
  }

  const items = [];
  const activeWindows = [];

  function showStatus(message) {
    status.textContent = message;
    window.setTimeout(() => {
      if (status.textContent === message) status.textContent = "";
    }, 3000);
  }

  function renderItems() {
    list.replaceChildren();
    shelf.hidden = items.length === 0;

    items.forEach(({ id, title }) => {
      const tab = document.createElement("button");
      tab.className = "minimized-window-tab";
      tab.type = "button";
      tab.dataset.minimizedId = id;
      tab.title = title;
      tab.setAttribute("aria-label", `Restaurar ${title}`);

      const logo = document.createElement("span");
      logo.className = "minimized-window-logo";
      logo.setAttribute("aria-hidden", "true");
      logo.textContent = "k";

      const label = document.createElement("span");
      label.className = "minimized-window-title";
      label.textContent = title;

      tab.append(logo, label);
      list.append(tab);
    });
  }

  function add(id, title, restore) {
    if (items.length >= 4) {
      showStatus("Hay 4 ventanas minimizadas. Cierra la ventana abierta antes de continuar.");
      return false;
    }
    if (items.some((item) => item.id === id)) {
      return false;
    }

    status.textContent = "";
    items.push({ id, title, restore });
    renderItems();
    return true;
  }

  function activate(id, title, minimize) {
    const existing = activeWindows.findIndex((item) => item.id === id);
    if (existing !== -1) activeWindows.splice(existing, 1);
    activeWindows.push({ id, title, minimize });
  }

  function deactivate(id) {
    const index = activeWindows.findIndex((item) => item.id === id);
    if (index !== -1) activeWindows.splice(index, 1);
  }

  function restore(id) {
    let index = items.findIndex((item) => item.id === id);
    if (index === -1) return false;

    const active = activeWindows[activeWindows.length - 1];
    if (active) {
      if (items.length >= 4) {
        showStatus("Primero cierra la ventana abierta para restaurar otra.");
        return false;
      }

      if (!active.minimize()) return false;
      index = items.findIndex((item) => item.id === id);
      if (index === -1) return false;
    }

    const [item] = items.splice(index, 1);
    status.textContent = "";
    renderItems();
    item.restore();
    return true;
  }

  list.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const tab = event.target.closest("[data-minimized-id]");
    if (!tab) return;

    restore(tab.dataset.minimizedId);
  });

  return { add, activate, deactivate, restore };
}
