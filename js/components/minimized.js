const STORAGE_KEY = "portafolio:minimized-windows:v1";
const STORAGE_VERSION = 1;
const restoreTypes = new Set(["terminal", "portfolio"]);
const desktopDirectories = new Set(["programacion", "ciberseguridad", "redes", "no-abrir"]);

function normalizeItem(item) {
  if (
    !item ||
    typeof item.id !== "string" ||
    typeof item.title !== "string" ||
    !item.title.trim() ||
    item.title.length > 120 ||
    !restoreTypes.has(item.type) ||
    typeof item.maximized !== "boolean"
  ) {
    return null;
  }

  if (item.type === "terminal") {
    return item.id === "terminal"
      ? { id: item.id, title: item.title, type: item.type, maximized: item.maximized }
      : null;
  }

  if (
    !/^portfolio-\d+$/.test(item.id) ||
    typeof item.contentKey !== "string" ||
    !/^(section:(work|about|contact|env|version|music)|project:[a-z0-9-]+)$/.test(item.contentKey) ||
    (item.origin !== undefined && !["home", "terminal", "desktop"].includes(item.origin)) ||
    (
      item.directory !== undefined &&
      (
        item.contentKey !== "section:work" ||
        (item.directory !== "" && !desktopDirectories.has(item.directory))
      )
    )
  ) {
    return null;
  }

  const title = item.contentKey === "section:work" ? "Escritorio" : item.title;

  return {
    id: item.id,
    title,
    type: item.type,
    contentKey: item.contentKey,
    origin: item.origin || "desktop",
    maximized: item.maximized,
    ...(item.directory ? { directory: item.directory } : {})
  };
}

function readSavedItems() {
  let serialized;
  try {
    serialized = window.sessionStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.warn("No se pudo leer el estado de ventanas de esta sesión.", error);
    return { items: [], needsSave: false };
  }

  if (serialized === null) return { items: [], needsSave: false };

  let saved;
  try {
    saved = JSON.parse(serialized);
  } catch (error) {
    console.warn("El estado guardado de ventanas está dañado y se descartará.", error);
    return { items: [], needsSave: true };
  }

  if (!saved || saved.version !== STORAGE_VERSION || !Array.isArray(saved.items)) {
    console.warn("El estado guardado de ventanas no es compatible y se descartará.");
    return { items: [], needsSave: true };
  }

  const items = [];
  const seenIds = new Set();
  saved.items.forEach((entry) => {
    const item = normalizeItem(entry);
    if (!item || seenIds.has(item.id)) return;
    seenIds.add(item.id);
    items.push(item);
  });

  const needsSave = items.length !== saved.items.length ||
    items.some((item, index) =>
      item.title !== saved.items[index]?.title ||
      item.origin !== saved.items[index]?.origin
    );
  if (needsSave) {
    console.warn("Se descartaron pestañas minimizadas inválidas o repetidas.");
  }
  if (items.length > 4) {
    console.warn("Se descartaron pestañas minimizadas por encima del máximo de cuatro.");
  }
  return { items: items.slice(0, 4), needsSave: needsSave || items.length > 4 };
}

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

  const saved = readSavedItems();
  const items = saved.items.map((item) => ({ ...item, restore: null }));
  const activeWindows = [];
  const restorers = new Map();
  let restorePending = false;

  function persistItems() {
    const state = {
      version: STORAGE_VERSION,
      items: items.map(({ restore, ...item }) => item)
    };

    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn("No se pudo guardar el estado de ventanas de esta sesión.", error);
    }
  }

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

  function add(id, title, restore, metadata) {
    if (items.length >= 4) {
      showStatus("Hay 4 ventanas minimizadas. Cierra la ventana abierta antes de continuar.");
      return false;
    }
    if (items.some((item) => item.id === id)) return false;

    const savedItem = normalizeItem({ id, title, ...metadata });
    if (!savedItem || typeof restore !== "function") {
      throw new Error("No se pudo guardar una pestaña minimizada válida.");
    }

    status.textContent = "";
    items.push({ ...savedItem, restore });
    persistItems();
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

  function restoreItem(id) {
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return false;

    const item = items[index];
    const restore = item.restore || restorers.get(item.type);
    if (!restore) {
      console.error(`No se encontró cómo restaurar la ventana "${item.title}".`);
      showStatus("No se pudo restaurar esa ventana.");
      return false;
    }

    items.splice(index, 1);
    persistItems();
    status.textContent = "";
    renderItems();

    if (restore(item) === false) {
      console.warn(`Se descartó el estado obsoleto de "${item.title}".`);
      showStatus("Esa ventana ya no está disponible.");
      return false;
    }
    return true;
  }

  function restore(id) {
    if (restorePending || !items.some((item) => item.id === id)) return false;

    const active = activeWindows[activeWindows.length - 1];
    if (active) {
      if (items.length >= 4) {
        showStatus("Primero cierra la ventana abierta para restaurar otra.");
        return false;
      }

      restorePending = true;
      const minimized = active.minimize(() => {
        restorePending = false;
        restoreItem(id);
      });
      if (!minimized) {
        restorePending = false;
        return false;
      }
      return true;
    }

    return restoreItem(id);
  }

  function registerRestorer(type, restore) {
    if (!restoreTypes.has(type) || typeof restore !== "function") {
      throw new Error("Se intentó registrar una función de restauración inválida.");
    }
    restorers.set(type, restore);
  }

  function createId(prefix) {
    let sequence = 1;
    let id = `${prefix}-${sequence}`;
    while (items.some((item) => item.id === id) || activeWindows.some((item) => item.id === id)) {
      sequence += 1;
      id = `${prefix}-${sequence}`;
    }
    return id;
  }

  list.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const tab = event.target.closest("[data-minimized-id]");
    if (!tab) return;

    restore(tab.dataset.minimizedId);
  });

  if (saved.needsSave) persistItems();
  renderItems();
  return { add, activate, deactivate, restore, registerRestorer, createId };
}
