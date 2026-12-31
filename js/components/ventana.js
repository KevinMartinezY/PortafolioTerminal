import { desktopEntries, directoryEntries, projectData, windowData } from "../data/portfolio.js";
import { animateWindowIn, animateWindowOut } from "../animations.js";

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
          <button class="portfolio-back" id="portfolio-back" type="button" hidden>← Escritorio</button>
          <div class="portfolio-window-content">
            <div class="portfolio-copy">
              <p class="portfolio-description" id="portfolio-window-description"></p>
              <div id="portfolio-project-list" class="portfolio-project-list" hidden></div>
              <div id="portfolio-window-links" class="portfolio-window-links"></div>
              <a id="portfolio-window-link" class="portfolio-link" href="#" hidden></a>
            </div>
            <div class="portfolio-demo">
              <video id="portfolio-demo-frame" controls preload="metadata" autoplay playsinline loop hidden></video>
              <img id="portfolio-window-image" class="portfolio-window-image" alt="" hidden>
              <div id="portfolio-demo-placeholder" class="portfolio-demo-placeholder">Demostración en video</div>
            </div>
            <div id="portfolio-game" class="portfolio-game" hidden>
              <div id="portfolio-game-player" class="portfolio-game-player"></div>
              <p id="portfolio-game-status" class="portfolio-game-status" role="status" aria-live="polite"></p>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

// Cada apertura sustituye el contenido y conserva su contexto para volver al origen.
export function initializeVentana(app, minimizedWindows, openCVDialog) {
  const overlay = app.querySelector("#portfolio-window-overlay");
  const windowElement = app.querySelector(".portfolio-window");
  const windowBody = app.querySelector(".portfolio-window-body");
  const title = app.querySelector("#portfolio-window-title");
  const backButton = app.querySelector("#portfolio-back");
  const description = app.querySelector("#portfolio-window-description");
  const projectList = app.querySelector("#portfolio-project-list");
  const links = app.querySelector("#portfolio-window-links");
  const link = app.querySelector("#portfolio-window-link");
  const videoFrame = app.querySelector("#portfolio-demo-frame");
  const image = app.querySelector("#portfolio-window-image");
  const videoPlaceholder = app.querySelector("#portfolio-demo-placeholder");
  const game = app.querySelector("#portfolio-game");
  const gamePlayer = app.querySelector("#portfolio-game-player");
  const gameStatus = app.querySelector("#portfolio-game-status");
  const closeButton = app.querySelector("#portfolio-close");
  const minimizeButton = app.querySelector("#portfolio-minimize");
  const maximizeButton = app.querySelector("#portfolio-maximize");

  if (
    !overlay || !windowElement || !windowBody || !title || !backButton || !description || !projectList ||
    !links || !link || !videoFrame || !image || !videoPlaceholder || !game || !gamePlayer || !gameStatus || !closeButton ||
    !minimizeButton || !maximizeButton || !minimizedWindows || typeof openCVDialog !== "function"
  ) {
    throw new Error("No se pudo inicializar la ventana: falta un elemento requerido.");
  }

  let returnFocus = null;
  let currentContent = null;
  let currentDirectory = "";
  let currentOrigin = "desktop";
  let activeWindowId = null;
  let jsDosRuntimePromise = null;
  let jsDosStylesPromise = null;
  let jsDosStylesheet = null;
  let rejectJsDosStylesLoad = null;
  let doomPlayer = null;
  let doomGeneration = 0;
  let doomStopPromise = Promise.resolve();
  let nativeAudioContextName = null;
  let nativeAudioContextConstructor = null;
  let trackedAudioContextConstructor = null;
  let doomAudioUnlockRequested = false;
  const doomAudioContexts = new Set();
  const doomWASDKeys = new Map([
    ["KeyW", ["ArrowUp", 38]],
    ["KeyS", ["ArrowDown", 40]],
    ["KeyA", ["ArrowLeft", 37]],
    ["KeyD", ["ArrowRight", 39]]
  ]);
  const translatedDoomKeys = new WeakSet();
  const gamePlayerMount = document.createElement("div");
  gamePlayerMount.className = "jsdos-mount";
  gamePlayerMount.setAttribute("part", "player");
  gamePlayer.append(gamePlayerMount);
  let gameUiObserver = null;

  function localizeJsDosUi() {
    const translations = new Map([
      ["Click to capture mouse", "Haz clic para capturar el mouse"],
      ["Use `Esc` to unlock", "Pulsa Esc para liberar el mouse"],
      ["Use slider on the left to change sensitivity", "Usa el control lateral para ajustar la sensibilidad"]
    ]);

    gamePlayer.querySelectorAll("div").forEach((element) => {
      const text = element.textContent.trim();
      const sensitivity = text.match(/^(?:Current sensitivity|Sensibilidad actual):\s*([0-9.]+)(?::\s*[0-9.]+)?$/);
      const translated = translations.get(text) ||
        (sensitivity ? `Sensibilidad actual: ${sensitivity[1]}` : null);
      if (translated && text !== translated) element.textContent = translated;
    });
  }

  function observeJsDosUi() {
    if (gameUiObserver) return;
    gameUiObserver = new MutationObserver(localizeJsDosUi);
    gameUiObserver.observe(gamePlayer, { childList: true, subtree: true, characterData: true });
    localizeJsDosUi();
  }

  function disconnectJsDosUiObserver() {
    gameUiObserver?.disconnect();
    gameUiObserver = null;
  }

  function resumeDoomAudioContext(audioContext) {
    if (audioContext.state === "running" || audioContext.state === "closed") {
      return Promise.resolve(audioContext.state);
    }

    try {
      return Promise.resolve(audioContext.resume()).then(() => {
        if (audioContext.state === "running" && gameStatus.textContent === "Haz clic en el juego para activar el sonido.") {
          gameStatus.textContent = "";
        }
        return audioContext.state;
      }).catch((error) => {
        if (error.name !== "NotAllowedError") {
          console.error("No se pudo reanudar el audio de DOOM.", error);
        }
        if (currentContent?.game === "doom" && !overlay.hidden) {
          gameStatus.textContent = "Haz clic en el juego para activar el sonido.";
        }
        return audioContext.state;
      });
    } catch (error) {
      console.error("No se pudo reanudar el audio de DOOM.", error);
      if (currentContent?.game === "doom" && !overlay.hidden) {
        gameStatus.textContent = "Haz clic en el juego para activar el sonido.";
      }
      return Promise.resolve(audioContext.state);
    }
  }

  function requestDoomAudioUnlock() {
    doomAudioUnlockRequested = true;
    return Promise.all([...doomAudioContexts].map(resumeDoomAudioContext));
  }

  function trackDoomAudioContexts() {
    if (trackedAudioContextConstructor) return;

    nativeAudioContextName = typeof window.AudioContext === "function"
      ? "AudioContext"
      : "webkitAudioContext";
    nativeAudioContextConstructor = window[nativeAudioContextName];
    if (typeof nativeAudioContextConstructor !== "function") return;

    trackedAudioContextConstructor = new Proxy(nativeAudioContextConstructor, {
      construct(target, args, newTarget) {
        const audioContext = Reflect.construct(target, args, newTarget);
        doomAudioContexts.add(audioContext);
        if (doomAudioUnlockRequested) void resumeDoomAudioContext(audioContext);
        return audioContext;
      }
    });

    try {
      window[nativeAudioContextName] = trackedAudioContextConstructor;
    } catch (error) {
      trackedAudioContextConstructor = null;
      nativeAudioContextConstructor = null;
      nativeAudioContextName = null;
      console.error("No se pudo preparar la reanudación de audio de DOOM.", error);
    }
  }

  function releaseDoomAudioContexts() {
    if (
      nativeAudioContextName &&
      window[nativeAudioContextName] === trackedAudioContextConstructor
    ) {
      window[nativeAudioContextName] = nativeAudioContextConstructor;
    }
    nativeAudioContextName = null;
    nativeAudioContextConstructor = null;
    trackedAudioContextConstructor = null;
    doomAudioUnlockRequested = false;

    const contexts = [...doomAudioContexts];
    doomAudioContexts.clear();
    return Promise.all(contexts.map((audioContext) => {
      if (audioContext.state === "closed") return Promise.resolve();
      return audioContext.close().catch((error) => {
        console.error("No se pudo liberar el contexto de audio de DOOM.", error);
      });
    }));
  }

  gamePlayer.addEventListener("pointerdown", requestDoomAudioUnlock, true);
  gamePlayer.addEventListener("keydown", requestDoomAudioUnlock, true);

  function translateDoomMovement(event) {
    if (
      translatedDoomKeys.has(event) || currentContent?.game !== "doom" || overlay.hidden ||
      event.isComposing || event.ctrlKey || event.altKey || event.metaKey
    ) {
      return;
    }

    const [key, keyCode] = doomWASDKeys.get(event.code) || [];
    if (!key) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    const translatedEvent = new KeyboardEvent(event.type, {
      key,
      code: key,
      bubbles: true,
      cancelable: true,
      repeat: event.repeat,
      shiftKey: event.shiftKey
    });
    Object.defineProperties(translatedEvent, {
      keyCode: { value: keyCode },
      which: { value: keyCode }
    });
    translatedDoomKeys.add(translatedEvent);
    gamePlayer.dispatchEvent(translatedEvent);
  }

  document.addEventListener("keydown", translateDoomMovement, true);
  document.addEventListener("keyup", translateDoomMovement, true);

  function loadJsDosRuntime() {
    if (typeof window.Dos === "function") return Promise.resolve(window.Dos);
    if (jsDosRuntimePromise) return jsDosRuntimePromise;

    jsDosRuntimePromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://v8.js-dos.com/latest/js-dos.js";
      script.async = true;
      script.addEventListener("load", () => {
        if (typeof window.Dos !== "function") {
          jsDosRuntimePromise = null;
          reject(new Error("El CDN no expuso la función Dos."));
          return;
        }
        resolve(window.Dos);
      }, { once: true });
      script.addEventListener("error", () => {
        jsDosRuntimePromise = null;
        script.remove();
        reject(new Error("No se pudo cargar el runtime de js-dos."));
      }, { once: true });
      document.head.append(script);
    });

    return jsDosRuntimePromise;
  }

  function loadJsDosStyles() {
    if (jsDosStylesPromise) return jsDosStylesPromise;

    jsDosStylesPromise = new Promise((resolve, reject) => {
      const stylesheet = document.createElement("link");
      stylesheet.rel = "stylesheet";
      stylesheet.href = "https://v8.js-dos.com/latest/js-dos.css";
      jsDosStylesheet = stylesheet;
      rejectJsDosStylesLoad = reject;
      stylesheet.addEventListener("load", resolve, { once: true });
      stylesheet.addEventListener("error", () => {
        jsDosStylesPromise = null;
        jsDosStylesheet = null;
        rejectJsDosStylesLoad = null;
        stylesheet.remove();
        reject(new Error("No se pudieron cargar los estilos de js-dos."));
      }, { once: true });
      document.head.append(stylesheet);
    });

    return jsDosStylesPromise;
  }

  function releaseJsDosStyles() {
    const rejectPendingLoad = rejectJsDosStylesLoad;
    rejectJsDosStylesLoad = null;
    jsDosStylesheet?.remove();
    jsDosStylesheet = null;
    jsDosStylesPromise = null;
    rejectPendingLoad?.(new Error("Se canceló la carga de estilos de js-dos."));
  }

  async function startDoomPlayer() {
    if (doomPlayer) {
      try {
        doomPlayer.setPaused(false);
        gameStatus.textContent = "";
      } catch (error) {
        gameStatus.textContent = "No se pudo reanudar DOOM. Cierra la ventana e inténtalo de nuevo.";
        console.error("No se pudo reanudar el emulador de DOOM.", error);
      }
      return;
    }

    const generation = ++doomGeneration;
    gameStatus.textContent = "Cargando DOOM...";
    trackDoomAudioContexts();

    try {
      const [Dos] = await Promise.all([loadJsDosRuntime(), loadJsDosStyles()]);
      await doomStopPromise;
      if (generation !== doomGeneration || overlay.hidden || currentContent?.game !== "doom") return;

      const player = Dos(gamePlayerMount, {
        url: new URL("assets/doom-shareware.jsdos", document.baseURI).href,
        autoStart: true,
        runInBackground: false,
        kiosk: true,
        imageRendering: "pixelated",
        renderAspect: "4/3",
        fsChanges: { local: false },
        onEvent: (event, ci) => {
          if (generation !== doomGeneration) return;
          if (event === "ci-ready") {
            gameStatus.textContent = "Haz clic en el juego para activar el sonido.";
            ci?.events().onMessage((type, ...messages) => {
              const message = messages.map(String).join(" ");
              if (type !== "error" || /^\[LOG_[A-Z0-9_]+\]/.test(message)) return;
              gameStatus.textContent = "El emulador reportó un error al iniciar DOOM.";
              console.error("Error del emulador de DOOM.", ...messages);
            });
          }
        }
      });
      if (
        !player || typeof player.stop !== "function" || typeof player.setPaused !== "function" ||
        typeof player.setVolume !== "function"
      ) {
        throw new Error("La API de js-dos no devolvió los controles esperados.");
      }
      doomPlayer = player;
      player.setVolume(1);
      observeJsDosUi();
    } catch (error) {
      if (generation !== doomGeneration) return;
      if (doomPlayer) {
        await stopDoomPlayer().catch((stopError) => {
          console.error("No se pudo detener el emulador de DOOM tras un error.", stopError);
        });
      } else {
        await releaseDoomAudioContexts();
        releaseJsDosStyles();
      }
      gamePlayerMount.replaceChildren();
      gameStatus.textContent = "No se pudo cargar DOOM. Verifica tu conexión y vuelve a abrir la ventana.";
      console.error("No se pudo iniciar el emulador de DOOM.", error);
    }
  }

  function stopDoomPlayer() {
    doomGeneration += 1;
    const player = doomPlayer;
    doomPlayer = null;
    if (!player) {
      disconnectJsDosUiObserver();
      gamePlayerMount.replaceChildren();
      doomStopPromise = releaseDoomAudioContexts().finally(releaseJsDosStyles);
      return doomStopPromise;
    }

    doomStopPromise = Promise.resolve()
      .then(() => player.stop())
      .then(() => gamePlayerMount.replaceChildren())
      .finally(() => {
        disconnectJsDosUiObserver();
        return releaseDoomAudioContexts().finally(releaseJsDosStyles);
      });
    return doomStopPromise;
  }

  function playProjectVideoWithAudio() {
    videoFrame.removeAttribute("muted");
    videoFrame.defaultMuted = false;
    videoFrame.muted = false;
    videoFrame.volume = 1;

    const source = videoFrame.src;
    const audioAttempt = videoFrame.play();

    if (!audioAttempt || typeof audioAttempt.catch !== "function") return;

    audioAttempt.catch((error) => {
      if (error.name !== "NotAllowedError") {
        console.error("No se pudo iniciar el video del proyecto.", error);
        return;
      }
      if (
        videoFrame.hidden || overlay.hidden || windowElement.dataset.transitioning === "true" ||
        videoFrame.src !== source
      ) {
        return;
      }

      videoFrame.removeAttribute("muted");
      videoFrame.defaultMuted = false;
      videoFrame.volume = 1;
      videoFrame.muted = true;
      videoFrame.play().catch((fallbackError) => {
        if (fallbackError.name === "NotAllowedError") {
          console.info("El navegador bloqueó el autoplay; el video queda disponible con sus controles.");
          return;
        }
        console.error("No se pudo iniciar el video del proyecto en silencio.", fallbackError);
      });
    });
  }

  function createDesktopIcon(kind) {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("class", kind === "directory" || kind === "project"
      ? "portfolio-folder-icon"
      : "portfolio-file-icon");
    icon.setAttribute("viewBox", kind === "directory" || kind === "project" ? "0 0 40 32" : "0 0 32 40");
    icon.setAttribute("aria-hidden", "true");

    const shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
    shape.setAttribute(
      "d",
      kind === "directory" || kind === "project"
        ? "M2 6a3 3 0 0 1 3-3h10l4 5h16a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V6Z"
        : "M5 2h14l8 8v27H5V2Zm14 1v8h8M9 18h14M9 24h14M9 30h10"
    );
    shape.setAttribute("fill", "none");
    shape.setAttribute("stroke", "currentColor");
    shape.setAttribute("stroke-width", "2");
    icon.append(shape);
    return icon;
  }

  function renderDesktopEntries() {
    const entries = currentDirectory
      ? directoryEntries[currentDirectory] || []
      : desktopEntries;

    description.textContent = entries.length === 0 ? "En construcción." : "";

    entries.forEach((item) => {
      const isProject = item.type === "project";
      const itemData = isProject ? projectData[item.id] : item;
      if (!itemData) {
        throw new Error(`No existe el elemento de escritorio "${item.id}".`);
      }

      const entry = document.createElement("button");
      entry.className = "portfolio-project-link";
      entry.type = "button";
      if (isProject) entry.dataset.projectId = item.id;
      else if (item.type === "directory") entry.dataset.desktopDirectory = item.name;
      else entry.dataset.desktopAction = item.action;

      const label = document.createElement("span");
      label.textContent = isProject ? itemData.title : item.name;
      entry.append(createDesktopIcon(isProject ? "project" : item.type), label);
      projectList.append(entry);
    });
  }

  function showContent(content) {
    title.textContent = content.title;
    description.textContent = content.description;
    projectList.replaceChildren();
    links.replaceChildren();
    game.hidden = content.game !== "doom";
    projectList.hidden = !content.showDesktop && !content.showProjects;
    backButton.hidden = currentOrigin === "home" ||
      (currentOrigin !== "terminal" && content.showDesktop && !currentDirectory);
    backButton.textContent = currentOrigin === "terminal"
      ? "← Terminal"
      : content.showDesktop || !currentDirectory
        ? "← Escritorio"
        : `← ${currentDirectory}`;

    if (content.showDesktop) {
      renderDesktopEntries();
    } else if (content.showProjects) {
      Object.entries(projectData).forEach(([id, project]) => {
        const entry = document.createElement("button");
        entry.className = "portfolio-project-link";
        entry.type = "button";
        entry.dataset.projectId = id;
        const label = document.createElement("span");
        label.textContent = project.title;
        entry.append(createDesktopIcon("project"), label);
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
      image.removeAttribute("src");
      image.hidden = true;
      videoFrame.src = content.video;
      videoFrame.setAttribute("aria-label", `Video de demostración: ${content.title}`);
      videoFrame.autoplay = true;
      videoFrame.loop = true;
      videoFrame.muted = false;
      videoFrame.controls = true;
      videoFrame.playsInline = true;
      videoFrame.load();
      videoFrame.hidden = false;
      videoPlaceholder.hidden = true;
      playProjectVideoWithAudio();
    } else if (content.image) {
      videoFrame.pause();
      videoFrame.autoplay = false;
      videoFrame.removeAttribute("src");
      videoFrame.load();
      videoFrame.hidden = true;
      image.src = content.image;
      image.alt = content.imageAlt || content.title;
      image.hidden = false;
      videoPlaceholder.hidden = true;
    } else {
      videoFrame.pause();
      videoFrame.autoplay = false;
      videoFrame.removeAttribute("src");
      videoFrame.load();
      videoFrame.removeAttribute("aria-label");
      videoFrame.hidden = true;
      image.removeAttribute("src");
      image.hidden = true;
      videoPlaceholder.hidden = Boolean(content.textOnly);
    }

    if (content.game === "doom") {
      void startDoomPlayer();
    } else {
      stopDoomPlayer().catch((error) => {
        console.error("No se pudo liberar el emulador de DOOM al cambiar de vista.", error);
      });
    }
  }

  function setWindowContent(content) {
    currentContent = content;
    windowBody.classList.toggle("is-explorer", Boolean(content.showDesktop || content.showProjects));
    windowBody.classList.toggle("has-video", Boolean(content.video));
    windowBody.classList.toggle("has-game", content.game === "doom");
    windowBody.classList.toggle("is-text-only", Boolean(content.textOnly));
    showContent(content);
  }

  function getContentKey(content) {
    const section = Object.entries(windowData).find(([, value]) => value === content);
    if (section) return `section:${section[0]}`;

    const project = Object.entries(projectData).find(([, value]) => value === content);
    if (project) return `project:${project[0]}`;

    throw new Error("No se pudo identificar el contenido de la ventana minimizada.");
  }

  function openPortfolioWindow(
    content,
    opener = document.activeElement,
    restoredId = null,
    wasMaximized = false,
    restoredDirectory = "",
    origin = "desktop"
  ) {
    if (!content || typeof content.title !== "string" || typeof content.description !== "string") {
      throw new Error("El contenido de la ventana requiere título y descripción.");
    }
    if (!["home", "terminal", "desktop"].includes(origin)) {
      throw new Error(`Origen de ventana desconocido: "${origin}".`);
    }
    if (overlay.hidden) {
      returnFocus = opener instanceof HTMLElement ? opener : null;
      activeWindowId = restoredId || minimizedWindows.createId("portfolio");
      if (restoredId) {
        windowElement.classList.toggle("is-maximized", wasMaximized);
        maximizeButton.setAttribute("aria-pressed", String(wasMaximized));
      }
    }
    currentDirectory = origin === "desktop" ? restoredDirectory : "";
    currentOrigin = origin;
    setWindowContent(content);
    overlay.hidden = false;
    app.classList.add("portfolio-window-open");
    windowElement.style.pointerEvents = "";
    delete windowElement.dataset.transitioning;
    minimizedWindows.activate(activeWindowId, content.title, minimizePortfolioWindow);
    animateWindowIn(windowElement);
    closeButton.focus();
  }

  function closePortfolioWindow() {
    if (overlay.hidden || windowElement.dataset.transitioning === "true") return;

    windowElement.dataset.transitioning = "true";
    windowElement.style.pointerEvents = "none";
    videoFrame.pause();
    stopDoomPlayer().catch((error) => {
      console.error("No se pudo liberar el emulador de DOOM al cerrar la ventana.", error);
    });
    animateWindowOut(windowElement, () => {
      overlay.hidden = true;
      windowElement.classList.remove("is-maximized");
      maximizeButton.setAttribute("aria-pressed", "false");
      windowElement.style.pointerEvents = "";
      delete windowElement.dataset.transitioning;
      app.classList.remove("portfolio-window-open");
      videoFrame.removeAttribute("src");
      videoFrame.load();
      image.removeAttribute("src");
      image.hidden = true;
      minimizedWindows.deactivate(activeWindowId);
      activeWindowId = null;
      currentContent = null;
      if (returnFocus?.isConnected) returnFocus.focus();
    });
  }

  function minimizePortfolioWindow(onMinimized) {
    if (!currentContent || !activeWindowId || windowElement.dataset.transitioning === "true") return false;

    const snapshot = {
      content: currentContent,
      id: activeWindowId,
      fromTerminal: app.classList.contains("terminal-open"),
      origin: currentOrigin,
      returnFocus,
      wasMaximized: windowElement.classList.contains("is-maximized"),
      directory: currentDirectory
    };
    const contentKey = getContentKey(snapshot.content);
    const added = minimizedWindows.add(snapshot.id, snapshot.content.title, () => {
      if (snapshot.fromTerminal) {
        const terminalOverlay = app.querySelector("#terminal-overlay");
        if (!minimizedWindows.restore("terminal")) {
          if (terminalOverlay) terminalOverlay.hidden = false;
          app.classList.add("terminal-open");
        }
      }

      returnFocus = snapshot.returnFocus;
      openPortfolioWindow(
        snapshot.content,
        snapshot.returnFocus || undefined,
        snapshot.id,
        snapshot.wasMaximized,
        snapshot.directory,
        snapshot.origin
      );
    }, {
      type: "portfolio",
      contentKey,
      origin: snapshot.origin,
      maximized: snapshot.wasMaximized,
      ...(snapshot.directory ? { directory: snapshot.directory } : {})
    });

    if (!added) return false;

    windowElement.dataset.transitioning = "true";
    windowElement.style.pointerEvents = "none";
    videoFrame.pause();
    if (currentContent.game === "doom" && doomPlayer) {
      try {
        doomPlayer.setPaused(true);
      } catch (error) {
        console.error("No se pudo pausar DOOM al minimizar la ventana.", error);
      }
    }
    animateWindowOut(windowElement, () => {
      overlay.hidden = true;
      app.classList.remove("portfolio-window-open");
      windowElement.classList.remove("is-maximized");
      maximizeButton.setAttribute("aria-pressed", "false");
      windowElement.style.pointerEvents = "";
      delete windowElement.dataset.transitioning;
      minimizedWindows.deactivate(snapshot.id);
      activeWindowId = null;
      onMinimized?.();
    });
    return true;
  }

  minimizedWindows.registerRestorer("portfolio", (savedState) => {
    const [kind, key] = savedState.contentKey.split(":");
    let content = null;
    if (kind === "section" && Object.hasOwn(windowData, key)) content = windowData[key];
    if (kind === "project" && Object.hasOwn(projectData, key)) content = projectData[key];
    if (!content) return false;

    openPortfolioWindow(
      content,
      undefined,
      savedState.id,
      savedState.maximized,
      savedState.directory,
      savedState.origin
    );
    return true;
  });

  app.querySelectorAll("[data-open-window]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      const content = windowData[trigger.dataset.openWindow];
      if (!content) {
        throw new Error(`No existe contenido para "${trigger.dataset.openWindow}".`);
      }
      const origin = trigger.dataset.openWindow === "work" ? "desktop" : "home";
      openPortfolioWindow(content, trigger, null, false, "", origin);
    });
  });

  projectList.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const directoryEntry = event.target.closest("[data-desktop-directory]");
    if (directoryEntry) {
      const directory = directoryEntry.dataset.desktopDirectory;
      if (!Object.hasOwn(directoryEntries, directory)) {
        throw new Error(`No existe la carpeta "${directory}" en Escritorio.`);
      }
      currentDirectory = directory;
      showContent(currentContent);
      return;
    }

    const fileEntry = event.target.closest("[data-desktop-action]");
    if (fileEntry) {
      const action = fileEntry.dataset.desktopAction;
      if (Object.hasOwn(windowData, action)) {
        openPortfolioWindow(windowData[action], fileEntry, null, false, currentDirectory, currentOrigin);
      } else if (action === "doom") {
        openPortfolioWindow(projectData.doom, fileEntry, null, false, currentDirectory, currentOrigin);
      } else if (action === "cv") {
        openCVDialog();
      } else {
        throw new Error(`Acción de escritorio desconocida: "${action}".`);
      }
      return;
    }

    const entry = event.target.closest("[data-project-id]");
    if (!entry) return;

    if (!Object.hasOwn(projectData, entry.dataset.projectId)) {
      throw new Error(`No existe el proyecto "${entry.dataset.projectId}".`);
    }
    openPortfolioWindow(
      projectData[entry.dataset.projectId],
      entry,
      null,
      false,
      currentDirectory,
      currentOrigin
    );
  });

  backButton.addEventListener("click", () => {
    if (currentOrigin === "home") return;

    if (currentOrigin === "terminal") {
      closePortfolioWindow();
      return;
    }

    if (currentContent?.showDesktop && currentDirectory) {
      currentDirectory = "";
      showContent(currentContent);
      return;
    }

    if (!currentContent?.showDesktop) {
      currentDirectory = currentOrigin === "desktop" ? currentDirectory : "";
      setWindowContent(windowData.work);
      return;
    }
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
  minimizeButton.addEventListener("click", () => minimizePortfolioWindow());
  maximizeButton.addEventListener("click", () => {
    const isMaximized = windowElement.classList.toggle("is-maximized");
    maximizeButton.setAttribute("aria-pressed", String(isMaximized));
  });
  return openPortfolioWindow;
}
