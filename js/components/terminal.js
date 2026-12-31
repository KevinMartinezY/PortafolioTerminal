import { desktopEntries, directoryEntries, projectData, windowData } from "../data/portfolio.js";
import { animateWindowIn, animateWindowOut } from "../animations.js";

const directories = desktopEntries
  .filter((entry) => entry.type === "directory")
  .map(({ name }) => name);
const welcomeMessage = "Para obtener ayuda escribe: help.";

// Ventana y prompt inicial de la terminal.
export function renderTerminal() {
  return `
    <div id="terminal-overlay" hidden>
      <section class="terminal-window" role="dialog" aria-label="Ventana de terminal">
        <header class="terminal-titlebar">
          <svg class="terminal-logo" viewBox="0 0 24 28" aria-hidden="true">
            <path d="M12 1.5 21.2 6.8v14.4L12 26.5l-9.2-5.3V6.8L12 1.5Z" fill="none" stroke="currentColor" stroke-width="1.8"/>
            <text x="12" y="18" text-anchor="middle" fill="currentColor" font-size="14" font-family="monospace">k</text>
          </svg>
          <div class="terminal-controls">
            <button class="terminal-control" id="terminal-minimize" type="button" aria-label="Minimizar terminal">−</button>
            <button class="terminal-control" id="terminal-maximize" type="button" aria-label="Maximizar terminal" aria-pressed="false">□</button>
            <button class="terminal-control" id="terminal-close" type="button" aria-label="Cerrar terminal">×</button>
          </div>
        </header>
        <div class="terminal-screen" id="terminal-screen">
          <div class="terminal-output" id="terminal-output" role="log" aria-live="polite"></div>
          <form class="terminal-prompt" id="terminal-form" autocomplete="off">
            <span class="terminal-prompt-label" id="terminal-prompt-label">kev@terminal:~$</span>
            <input id="terminal-input" type="text" aria-label="Escribe un comando" autocapitalize="off" spellcheck="false">
          </form>
        </div>
      </section>
    </div>
  `;
}

// Comandos disponibles en esta fase y navegación entre carpetas.
export function initializeTerminal(app, openPortfolioWindow, minimizedWindows) {
  const trigger = app.querySelector("#terminal-trigger");
  const annotationTrigger = app.querySelector("#terminal-annotation-trigger");
  const overlay = app.querySelector("#terminal-overlay");
  const terminalWindow = app.querySelector(".terminal-window");
  const terminalScreen = app.querySelector("#terminal-screen");
  const terminalOutput = app.querySelector("#terminal-output");
  const terminalForm = app.querySelector("#terminal-form");
  const terminalInput = app.querySelector("#terminal-input");
  const promptLabel = app.querySelector("#terminal-prompt-label");
  const closeButton = app.querySelector("#terminal-close");
  const minimizeButton = app.querySelector("#terminal-minimize");
  const maximizeButton = app.querySelector("#terminal-maximize");

  if (
    !trigger || !annotationTrigger || !overlay || !terminalWindow || !terminalScreen || !terminalOutput ||
    !terminalForm || !terminalInput || !promptLabel || !closeButton ||
    !minimizeButton || !maximizeButton || typeof openPortfolioWindow !== "function" ||
    !minimizedWindows
  ) {
    throw new Error("No se pudo inicializar la terminal: falta un elemento requerido.");
  }

  let currentDirectory = "";

  function currentPath() {
    return currentDirectory ? `~/${currentDirectory}` : "~";
  }

  function updatePrompt() {
    promptLabel.textContent = `kev@terminal:${currentPath()}$`;
  }

  function appendLine(text, className = "") {
    const line = document.createElement("p");
    line.className = `terminal-line ${className}`.trim();
    line.textContent = text;
    terminalOutput.append(line);
    return line;
  }

  function appendCommand(command) {
    appendLine(`kev@terminal:${currentPath()}$ ${command}`, "terminal-command");
  }

  function printHelp() {
    const commands = [
      ["help", "muestra esta lista de comandos"],
      ["ls", "muestra carpetas y archivos"],
      ["cd <carpeta>", "entra a una carpeta"],
      ["cd ..", "regresa al Escritorio"],
      ["open <proyecto>", "abre un proyecto desde programacion"],
      ["cat <archivo>", "abre un archivo de texto"],
      ["clear", "limpia la pantalla"],
      ["exit", "cierra la terminal y vuelve a la portada"]
    ];

    commands.forEach(([command, description]) => {
      appendLine(`${command} — ${description}`);
    });
  }

  function printListing() {
    const entries = currentDirectory
      ? directoryEntries[currentDirectory] || []
      : desktopEntries.filter((entry) =>
          entry.type === "directory" || ["about.txt", "contact.txt", ".env"].includes(entry.name)
        );

    if (entries.length === 0) {
      appendLine("No hay elementos en esta carpeta.");
      return;
    }

    const listing = document.createElement("div");
    listing.className = "terminal-listing";

    entries.forEach((item) => {
      const name = item.type === "project" ? item.id : item.name;
      const entry = document.createElement("span");
      entry.className = `terminal-entry terminal-${item.type}`;
      /*
       * Kevin desactivó los accesos directos de `ls`; restaura este botón y el
       * listener inferior si decide volver a permitirlos.
       * const entry = document.createElement("button");
       * entry.type = "button";
       * entry.dataset.terminalCommand = item.type === "directory"
       *   ? `cd ${name}`
       *   : item.type === "project"
       *     ? `open ${name}`
       *     : item.action === "doom"
       *       ? "doom"
       *       : `cat ${name}`;
       */
      entry.textContent = item.type === "directory" ? `${name}/` : name;
      listing.append(entry);
    });

    terminalOutput.append(listing);
  }

  function changeDirectory(target) {
    if (!target) {
      appendLine("Uso: cd <carpeta>.");
      return;
    }

    if (target === "..") {
      if (!currentDirectory) {
        appendLine("Ya estás en la carpeta principal.");
        return;
      }

      currentDirectory = "";
      updatePrompt();
      return;
    }

    if (!directories.includes(target)) {
      appendLine(`No existe la carpeta "${target}".`);
      return;
    }

    if (currentDirectory && currentDirectory !== target) {
      appendLine("Usa cd .. para regresar antes de entrar a otra carpeta.");
      return;
    }

    currentDirectory = target;
    updatePrompt();
  }

  function getCompletionCandidates(command, argumentIndex) {
    if (argumentIndex === 0) {
      const commands = ["help", "ls", "cd", "cat", "open", "clear", "exit"];
      return currentDirectory === "no-abrir"
        ? [...commands, "doom", "doom.exe", "./doom.exe"]
        : commands;
    }

    if (argumentIndex !== 1) return [];

    if (command === "cd") {
      return currentDirectory ? [".."] : ["..", ...directories];
    }

    if (command === "cat") {
      const entries = currentDirectory
        ? directoryEntries[currentDirectory] || []
        : desktopEntries.filter((entry) =>
            ["about.txt", "contact.txt", ".env"].includes(entry.name)
          );
      return entries
        .filter((entry) => entry.type === "file" && entry.action !== "doom")
        .map(({ name }) => name);
    }

    if (command === "open" && currentDirectory === "programacion") {
      return (directoryEntries.programacion || [])
        .filter((entry) => entry.type === "project")
        .map(({ id }) => id);
    }

    return [];
  }

  function completeInput() {
    const value = terminalInput.value;
    const cursor = terminalInput.selectionStart ?? value.length;
    let tokenStart = cursor;
    let tokenEnd = cursor;

    while (tokenStart > 0 && !/\s/.test(value[tokenStart - 1])) tokenStart -= 1;
    while (tokenEnd < value.length && !/\s/.test(value[tokenEnd])) tokenEnd += 1;

    const wordsBeforeToken = value.slice(0, tokenStart).trim().split(/\s+/).filter(Boolean);
    const command = wordsBeforeToken[0] || "";
    const argumentIndex = wordsBeforeToken.length;
    const prefix = value.slice(tokenStart, cursor);
    const matches = getCompletionCandidates(command, argumentIndex)
      .filter((candidate) => candidate.startsWith(prefix));

    if (matches.length === 0) return;

    let completion = matches[0];
    if (matches.length > 1) {
      const commonPrefix = matches.reduce((shared, candidate) => {
        let index = 0;
        while (
          index < shared.length &&
          index < candidate.length &&
          shared[index] === candidate[index]
        ) {
          index += 1;
        }
        return shared.slice(0, index);
      });
      completion = commonPrefix;
      appendLine(matches.join("  "), "terminal-completions");
      terminalScreen.scrollTop = terminalScreen.scrollHeight;
    }

    terminalInput.value = value.slice(0, tokenStart) + completion + value.slice(tokenEnd);
    const nextCursor = tokenStart + completion.length;
    terminalInput.setSelectionRange(nextCursor, nextCursor);
    terminalInput.focus();
  }

  function openProject(target) {
    const isAvailableProject = (directoryEntries[currentDirectory] || [])
      .some((entry) => entry.type === "project" && entry.id === target);
    if (currentDirectory !== "programacion" || !isAvailableProject) {
      appendLine("Entra a programacion para abrir proyectos.");
      return;
    }

    if (!Object.hasOwn(projectData, target)) {
      appendLine(`No existe el proyecto "${target}".`);
      return;
    }

    openPortfolioWindow(projectData[target], terminalInput, null, false, "", "terminal");
  }

  function openDoom() {
    if (currentDirectory !== "no-abrir") {
      appendLine("El archivo doom.exe está en no-abrir.");
      return;
    }

    openPortfolioWindow(projectData.doom, terminalInput, null, false, "", "terminal");
  }

  function openTextFile(target) {
    const textFiles = {
      "about.txt": windowData.about,
      "contact.txt": windowData.contact,
      ".env": windowData.env,
      "portafolio-ultima-ultima-ultima-version.txt": windowData.version,
      "rolitas-para-programar.txt": windowData.music
    };
    const content = Object.hasOwn(textFiles, target) ? textFiles[target] : null;

    if (!content) {
      appendLine(`No existe el archivo "${target}".`);
      return;
    }

    openPortfolioWindow(content, terminalInput, null, false, "", "terminal");
  }

  function closeTerminal() {
    if (overlay.hidden || terminalWindow.dataset.transitioning === "true") return;
    terminalWindow.dataset.transitioning = "true";
    terminalWindow.style.pointerEvents = "none";
    terminalInput.disabled = true;
    animateWindowOut(terminalWindow, () => {
      overlay.hidden = true;
      terminalWindow.classList.remove("is-maximized");
      maximizeButton.setAttribute("aria-pressed", "false");
      terminalWindow.style.pointerEvents = "";
      terminalInput.disabled = false;
      delete terminalWindow.dataset.transitioning;
      app.classList.remove("terminal-open");
      minimizedWindows.deactivate("terminal");
      trigger.focus();
    });
  }

  function restoreTerminal(wasMaximized = false) {
    overlay.hidden = false;
    app.classList.add("terminal-open");
    terminalInput.disabled = false;
    terminalWindow.classList.toggle("is-maximized", wasMaximized);
    maximizeButton.setAttribute("aria-pressed", String(wasMaximized));
    minimizedWindows.activate("terminal", "Terminal", minimizeTerminal);
    terminalInput.focus();
    terminalWindow.style.pointerEvents = "";
    delete terminalWindow.dataset.transitioning;
    animateWindowIn(terminalWindow);
  }

  function minimizeTerminal(onMinimized) {
    if (overlay.hidden || terminalWindow.dataset.transitioning === "true") return false;

    const wasMaximized = terminalWindow.classList.contains("is-maximized");
    const added = minimizedWindows.add(
      "terminal",
      "Terminal",
      () => restoreTerminal(wasMaximized),
      { type: "terminal", maximized: wasMaximized }
    );

    if (!added) return false;

    terminalWindow.dataset.transitioning = "true";
    terminalWindow.style.pointerEvents = "none";
    terminalInput.disabled = true;
    animateWindowOut(terminalWindow, () => {
      overlay.hidden = true;
      app.classList.remove("terminal-open");
      terminalWindow.classList.remove("is-maximized");
      maximizeButton.setAttribute("aria-pressed", "false");
      terminalWindow.style.pointerEvents = "";
      terminalInput.disabled = false;
      delete terminalWindow.dataset.transitioning;
      minimizedWindows.deactivate("terminal");
      onMinimized?.();
    });
    return true;
  }

  function runCommand(command) {
    const [name, ...args] = command.split(/\s+/);

    switch (name) {
      case "help":
        printHelp();
        break;
      case "ls":
        printListing();
        break;
      case "cd":
        changeDirectory(args[0]);
        break;
      case "open":
        if (!args[0]) {
          appendLine("Uso: open <proyecto>.");
        } else {
          openProject(args[0]);
        }
        break;
      case "cat":
        if (!args[0]) {
          appendLine("Uso: cat <archivo>.");
        } else {
          openTextFile(args[0]);
        }
        break;
      case "clear":
        terminalOutput.replaceChildren();
        terminalScreen.scrollTop = 0;
        break;
      case "exit":
        closeTerminal();
        break;
      case "doom":
      case "doom.exe":
      case "./doom.exe":
        openDoom();
        break;
      default:
        appendLine("Comando no reconocido, escribe help para ver los comandos.");
    }
  }

  function resetTerminal() {
    currentDirectory = "";
    terminalOutput.replaceChildren();
    appendLine(welcomeMessage, "terminal-welcome");
    terminalInput.value = "";
    updatePrompt();
    terminalWindow.classList.remove("is-maximized");
    maximizeButton.setAttribute("aria-pressed", "false");
  }

  minimizedWindows.registerRestorer("terminal", (savedState) => {
    resetTerminal();
    restoreTerminal(savedState.maximized);
    return true;
  });

  annotationTrigger.addEventListener("click", () => trigger.click());

  trigger.addEventListener("click", () => {
    if (minimizedWindows.restore("terminal")) {
      return;
    }

    resetTerminal();
    restoreTerminal();
    requestAnimationFrame(() => terminalInput.focus());
  });

  terminalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const command = terminalInput.value.trim();
    terminalInput.value = "";

    if (!command) {
      terminalInput.focus();
      return;
    }

    appendCommand(command);
    runCommand(command);
    if (!overlay.hidden && !app.classList.contains("portfolio-window-open")) {
      terminalInput.focus();
      terminalScreen.scrollTop = terminalScreen.scrollHeight;
    }
  });

  terminalInput.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    event.preventDefault();
    completeInput();
  });

  /*
   * Kevin decidió que `ls` se opera escribiendo comandos, no haciendo clic.
   * Reactiva este listener junto con el botón de `printListing` si cambia de opinión.
   * terminalOutput.addEventListener("click", (event) => {
   *   if (!(event.target instanceof Element)) return;
   *   const entry = event.target.closest("[data-terminal-command]");
   *   if (!entry) return;
   *   const command = entry.dataset.terminalCommand;
   *   if (!command) return;
   *   appendCommand(command);
   *   runCommand(command);
   *   terminalInput.focus();
   *   terminalScreen.scrollTop = terminalScreen.scrollHeight;
   * });
   */

  closeButton.addEventListener("click", closeTerminal);
  minimizeButton.addEventListener("click", () => minimizeTerminal());
  maximizeButton.addEventListener("click", () => {
    const isMaximized = terminalWindow.classList.toggle("is-maximized");
    maximizeButton.setAttribute("aria-pressed", String(isMaximized));
  });
}
