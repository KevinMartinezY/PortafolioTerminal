import { projectData, windowData } from "../data/portfolio.js";

// Plantilla única para proyectos y secciones informativas.
export function renderVentana() {
  return `
    <div id="portfolio-window-overlay" hidden>
      <section class="portfolio-window" role="dialog" aria-modal="true" aria-labelledby="portfolio-window-title" tabindex="-1">
        <header class="portfolio-titlebar">
          <svg class="portfolio-logo" viewBox="0 0 24 28" aria-hidden="true">
            <path d="M12 1.5 21.2 6.8v14.4L12 26.5l-9.2-5.3V6.8L12 1.5Z" fill="none" stroke="currentColor" stroke-width="1.8"/>
            <text x="12" y="18" text-anchor="middle" fill="currentColor" font-size="14" font-family="monospace">k</text>
          </svg>
          <h2 id="portfolio-window-title"></h2>
          <div class="portfolio-controls">
            <button class="portfolio-control" id="portfolio-minimize" type="button" aria-label="Minimizar ventana">−</button>
            <button class="portfolio-control" id="portfolio-maximize" type="button" aria-label="Maximizar ventana" aria-pressed="false">□</button>
            <button class="portfolio-control" id="portfolio-close" type="button" aria-label="Cerrar ventana">×</button>
          </div>
        </header>
        <div class="portfolio-window-body">
          <div class="portfolio-copy">
            <p class="portfolio-description" id="portfolio-window-description"></p>
            <div id="portfolio-project-list" class="portfolio-project-list" hidden></div>
            <div id="portfolio-window-links" class="portfolio-window-links"></div>
            <a id="portfolio-window-link" class="portfolio-link" href="#" hidden></a>
          </div>
          <div class="portfolio-demo">
            <video id="portfolio-demo-frame" controls preload="metadata" playsinline hidden></video>
            <div id="portfolio-demo-placeholder" class="portfolio-demo-placeholder">Video demo</div>
          </div>
        </div>
      </section>
    </div>
  `;
}

// Cada apertura sustituye el contenido y conserva su contexto para volver al origen.
export function initializeVentana(app, minimizedWindows) {
  const overlay = app.querySelector("#portfolio-window-overlay");
  const windowElement = app.querySelector(".portfolio-window");
  const windowBody = app.querySelector(".portfolio-window-body");
  const title = app.querySelector("#portfolio-window-title");
  const description = app.querySelector("#portfolio-window-description");
  const projectList = app.querySelector("#portfolio-project-list");
  const links = app.querySelector("#portfolio-window-links");
  const link = app.querySelector("#portfolio-window-link");
  const videoFrame = app.querySelector("#portfolio-demo-frame");
  const videoPlaceholder = app.querySelector("#portfolio-demo-placeholder");
  const closeButton = app.querySelector("#portfolio-close");
  const minimizeButton = app.querySelector("#portfolio-minimize");
  const maximizeButton = app.querySelector("#portfolio-maximize");

  if (
    !overlay || !windowElement || !windowBody || !title || !description || !projectList ||
    !links || !link || !videoFrame || !videoPlaceholder || !closeButton ||
    !minimizeButton || !maximizeButton || !minimizedWindows
  ) {
    throw new Error("No se pudo inicializar la ventana: falta un elemento requerido.");
  }

  let returnFocus = null;
  let currentContent = null;
  let activeWindowId = null;
  let minimizedSequence = 0;

  function showContent(content) {
    title.textContent = content.title;
    description.textContent = content.description;
    projectList.replaceChildren();
    links.replaceChildren();
    projectList.hidden = !content.showProjects;

    if (content.showProjects) {
      Object.entries(projectData).forEach(([id, project]) => {
        const entry = document.createElement("button");
        entry.className = "portfolio-project-link";
        entry.type = "button";
        entry.dataset.projectId = id;
        const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        icon.setAttribute("class", "portfolio-folder-icon");
        icon.setAttribute("viewBox", "0 0 40 32");
        icon.setAttribute("aria-hidden", "true");
        const folderShape = document.createElementNS("http://www.w3.org/2000/svg", "path");
        folderShape.setAttribute("d", "M2 6a3 3 0 0 1 3-3h10l4 5h16a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V6Z");
        folderShape.setAttribute("fill", "none");
        folderShape.setAttribute("stroke", "currentColor");
        folderShape.setAttribute("stroke-width", "2");
        icon.append(folderShape);

        const label = document.createElement("span");
        label.textContent = project.title;
        entry.append(icon, label);
        projectList.append(entry);
      });
    }

    const contactLinks = content.links || [];
    contactLinks.forEach(({ label, href }) => {
      const contactLink = document.createElement("a");
      contactLink.className = "portfolio-contact-link";
      contactLink.href = href;
      if (href.startsWith("https://")) {
        contactLink.target = "_blank";
        contactLink.rel = "noopener noreferrer";
      }
      contactLink.textContent = label;
      links.append(contactLink);
    });
    links.hidden = contactLinks.length === 0;

    link.hidden = !content.link;
    if (content.link) {
      link.href = content.link;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = content.linkText || "Abrir enlace";
    }

    if (content.video) {
      videoFrame.src = content.video;
      videoFrame.setAttribute("aria-label", `Video demo: ${content.title}`);
      videoFrame.load();
      videoFrame.hidden = false;
      videoPlaceholder.hidden = true;
    } else {
      videoFrame.pause();
      videoFrame.removeAttribute("src");
      videoFrame.load();
      videoFrame.removeAttribute("aria-label");
      videoFrame.hidden = true;
      videoPlaceholder.hidden = false;
    }
  }

  function openPortfolioWindow(content, opener = document.activeElement, restoredId = null) {
    if (!content || typeof content.title !== "string" || typeof content.description !== "string") {
      throw new Error("El contenido de la ventana requiere título y descripción.");
    }

    if (overlay.hidden) {
      returnFocus = opener instanceof HTMLElement ? opener : null;
      activeWindowId = restoredId || `portfolio-${++minimizedSequence}`;
    }
    currentContent = content;
    showContent(content);
    windowBody.classList.toggle("is-explorer", Boolean(content.showProjects));
    overlay.hidden = false;
    app.classList.add("portfolio-window-open");
    minimizedWindows.activate(activeWindowId, content.title, minimizePortfolioWindow);
    closeButton.focus();
  }

  function closePortfolioWindow() {
    overlay.hidden = true;
    windowElement.classList.remove("is-maximized");
    maximizeButton.setAttribute("aria-pressed", "false");
    app.classList.remove("portfolio-window-open");
    videoFrame.pause();
    videoFrame.removeAttribute("src");
    videoFrame.load();
    videoFrame.load();
    minimizedWindows.deactivate(activeWindowId);
    activeWindowId = null;
    currentContent = null;
    if (returnFocus?.isConnected) returnFocus.focus();
  }

  function minimizePortfolioWindow() {
    if (!currentContent || !activeWindowId) return false;

    const snapshot = {
      content: currentContent,
      id: activeWindowId,
      fromTerminal: app.classList.contains("terminal-open"),
      returnFocus,
      wasMaximized: windowElement.classList.contains("is-maximized")
    };
    const added = minimizedWindows.add(snapshot.id, snapshot.content.title, () => {
      if (snapshot.fromTerminal) {
        const terminalOverlay = app.querySelector("#terminal-overlay");
        if (!minimizedWindows.restore("terminal")) {
          if (terminalOverlay) terminalOverlay.hidden = false;
          app.classList.add("terminal-open");
        }
      }

      returnFocus = snapshot.returnFocus;
      openPortfolioWindow(snapshot.content, snapshot.returnFocus || undefined, snapshot.id);
      windowElement.classList.toggle("is-maximized", snapshot.wasMaximized);
      maximizeButton.setAttribute("aria-pressed", String(snapshot.wasMaximized));
    });

    if (!added) return false;

    overlay.hidden = true;
    app.classList.remove("portfolio-window-open");
    windowElement.classList.remove("is-maximized");
    maximizeButton.setAttribute("aria-pressed", "false");
    minimizedWindows.deactivate(snapshot.id);
    activeWindowId = null;
    return true;
  }

  app.querySelectorAll("[data-open-window]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      const content = windowData[trigger.dataset.openWindow];
      if (!content) {
        throw new Error(`No existe contenido para "${trigger.dataset.openWindow}".`);
      }
      openPortfolioWindow(content, trigger);
    });
  });

  projectList.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const entry = event.target.closest("[data-project-id]");
    if (!entry) return;

    if (!Object.hasOwn(projectData, entry.dataset.projectId)) {
      throw new Error(`No existe el proyecto "${entry.dataset.projectId}".`);
    }
    openPortfolioWindow(projectData[entry.dataset.projectId]);
  });

  link.addEventListener("click", (event) => {
    if (link.getAttribute("href") === "#") event.preventDefault();
  });
  links.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const placeholderLink = event.target.closest('a[href="#"]');
    if (placeholderLink) event.preventDefault();
  });

  closeButton.addEventListener("click", closePortfolioWindow);
  minimizeButton.addEventListener("click", minimizePortfolioWindow);
  maximizeButton.addEventListener("click", () => {
    const isMaximized = windowElement.classList.toggle("is-maximized");
    maximizeButton.setAttribute("aria-pressed", String(isMaximized));
  });

  return openPortfolioWindow;
}
