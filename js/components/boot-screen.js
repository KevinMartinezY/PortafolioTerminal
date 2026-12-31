import { FORZAR_ANIMACIONES } from "../animations.js";

const bootMessages = [
  "[  OK  ] Iniciando terminal",
  "[  OK  ] Cargando proyectos",
  "[  OK  ] Preparando Sobre mí",
  "[  OK  ] Preparando Contacto",
  "[  OK  ] Café virtual listo"
];

// El arranque es decorativo: nunca debe retener la portada.
export function renderBootScreen() {
  return `
    <section class="boot-screen" id="boot-screen" aria-label="Arranque del portafolio" aria-live="polite" hidden>
      <div class="boot-screen-content">
        <p class="boot-screen-heading">PixelitOS <span>iniciando sesión</span></p>
        <div class="boot-screen-messages" id="boot-screen-messages"></div>
        <div class="boot-progress-track" role="progressbar" aria-label="Progreso de inicio" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <span class="boot-progress-fill" id="boot-progress-fill"></span>
        </div>
      </div>
    </section>
  `;
}

export function initializeBootScreen(app) {
  return new Promise((resolve) => {
    const screen = app.querySelector("#boot-screen");
    const messages = app.querySelector("#boot-screen-messages");
    const progress = app.querySelector(".boot-progress-track");
    const progressFill = app.querySelector("#boot-progress-fill");

    if (!screen || !messages || !progress || !progressFill) {
      console.error("No se pudo mostrar la pantalla de arranque; se continúa con la portada.");
      resolve();
      return;
    }

    if (!FORZAR_ANIMACIONES && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      screen.remove();
      resolve();
      return;
    }

    screen.hidden = false;
    let messageIndex = 0;
    let finished = false;
    let intervalId;
    let timeoutId;
    let completionTimeoutId;

    function finish() {
      if (finished) return;
      finished = true;
      window.clearInterval(intervalId);
      window.clearTimeout(timeoutId);
      window.clearTimeout(completionTimeoutId);
      document.removeEventListener("keydown", finish);
      screen.removeEventListener("click", finish);
      screen.classList.add("is-exiting");
      window.setTimeout(() => {
        screen.remove();
        resolve();
      }, 180);
    }

    screen.addEventListener("click", finish);
    document.addEventListener("keydown", finish);

    intervalId = window.setInterval(() => {
      const line = document.createElement("p");
      line.className = "boot-screen-line";
      const message = bootMessages[messageIndex];
      const statusEnd = message.indexOf("]");
      const status = document.createElement("span");
      status.className = "boot-screen-status";
      status.textContent = message.slice(0, statusEnd + 1);
      line.append(status, document.createTextNode(message.slice(statusEnd + 1)));
      messages.append(line);

      messageIndex += 1;
      const percentage = Math.round((messageIndex / bootMessages.length) * 100);
      progress.setAttribute("aria-valuenow", String(percentage));
      progressFill.style.width = `${percentage}%`;

      if (messageIndex === bootMessages.length) {
        window.clearInterval(intervalId);
        completionTimeoutId = window.setTimeout(finish, 180);
      }
    }, 145);

    timeoutId = window.setTimeout(finish, 1500);
  });
}
