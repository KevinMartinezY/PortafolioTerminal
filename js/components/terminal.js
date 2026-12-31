import { projectData, windowData } from "../data/portfolio.js";

const directories = ["programacion", "ciberseguridad", "redes"];
const welcomeMessage = "Welcome, to get some help, type /help";

// Ventana y prompt inicial de la terminal.
export function renderTerminal() {
  return `
    <div id="terminal-overlay" hidden>
      <section class="terminal-window" role="dialog" aria-label="Terminal">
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
    !trigger || !overlay || !terminalWindow || !terminalScreen || !terminalOutput ||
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
      ["cd ..", "regresa a la carpeta principal"],
      ["open <proyecto>", "abre un proyecto desde programacion"],
      ["cat <archivo>", "abre About o Contact"],
      ["clear", "limpia la pantalla"],
      ["exit", "cierra la terminal y vuelve a la portada"]
    ];

    commands.forEach(([command, description]) => {
      appendLine(`${command} — ${description}`);
    });
  }

  function printListing() {
    const entries = currentDirectory
      ? currentDirectory === "programacion"
        ? [{ type: "project", name: "ajolote-y-grulla" }]
        : []
      : [
          ...directories.map((name) => ({ type: "directory", name })),
          { type: "file", name: "about.txt" },
          { type: "file", name: "contact.txt" }
        ];

    if (entries.length === 0) {
      appendLine("No hay elementos en esta carpeta.");
      return;
    }

    const listing = document.createElement("div");
    listing.className = "terminal-listing";

    entries.forEach(({ type, name }) => {
      if (type === "directory") {
        const entry = document.createElement("button");
        entry.className = "terminal-entry terminal-directory";
        entry.type = "button";
        entry.dataset.terminalCommand = `cd ${name}`;
        entry.textContent = `${name}/`;
        listing.append(entry);
        return;
      }

      const entry = document.createElement("span");
      entry.className = `terminal-entry terminal-${type}`;
      entry.textContent = name;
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

  function openProject(target) {
    if (currentDirectory !== "programacion") {
      appendLine("Entra a programacion para abrir proyectos.");
      return;
    }

    if (!Object.hasOwn(projectData, target)) {
      appendLine(`No existe el proyecto "${target}".`);
      return;
    }

    openPortfolioWindow(projectData[target], terminalInput);
  }

  function openTextFile(target) {
    const content = target === "about.txt"
      ? windowData.about
      : target === "contact.txt"
        ? windowData.contact
        : null;

    if (!content) {
      appendLine(`No existe el archivo "${target}".`);
      return;
    }

    openPortfolioWindow(content, terminalInput);
  }

  function closeTerminal() {
    overlay.hidden = true;
    terminalWindow.classList.remove("is-maximized");
    maximizeButton.setAttribute("aria-pressed", "false");
    app.classList.remove("terminal-open");
    minimizedWindows.deactivate("terminal");
    trigger.focus();
  }

  function restoreTerminal(wasMaximized = false) {
    overlay.hidden = false;
    app.classList.add("terminal-open");
    terminalWindow.classList.toggle("is-maximized", wasMaximized);
    maximizeButton.setAttribute("aria-pressed", String(wasMaximized));
    minimizedWindows.activate("terminal", "Terminal", minimizeTerminal);
    terminalInput.focus();
  }

  function minimizeTerminal() {
    const wasMaximized = terminalWindow.classList.contains("is-maximized");
    const added = minimizedWindows.add("terminal", "Terminal", () => {
      restoreTerminal(wasMaximized);
    });

    if (!added) return false;

    overlay.hidden = true;
    app.classList.remove("terminal-open");
    terminalWindow.classList.remove("is-maximized");
    maximizeButton.setAttribute("aria-pressed", "false");
    minimizedWindows.deactivate("terminal");
    return true;
  }

  function runCommand(command) {
    const [name, ...args] = command.split(/\s+/);

    switch (name) {
      case "help":
      case "/help":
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

  terminalOutput.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const entry = event.target.closest("[data-terminal-command]");
    if (!entry) return;

    const command = entry.dataset.terminalCommand;
    if (!command) return;

    appendCommand(command);
    runCommand(command);
    terminalInput.focus();
    terminalScreen.scrollTop = terminalScreen.scrollHeight;
  });

  closeButton.addEventListener("click", closeTerminal);
  minimizeButton.addEventListener("click", minimizeTerminal);
  maximizeButton.addEventListener("click", () => {
    const isMaximized = terminalWindow.classList.toggle("is-maximized");
    maximizeButton.setAttribute("aria-pressed", String(isMaximized));
  });
}
