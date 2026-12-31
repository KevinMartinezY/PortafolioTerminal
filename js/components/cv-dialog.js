import { animateWindowIn, animateWindowOut } from "../animations.js";

// Confirmación nativa para conservar teclado, Escape y foco accesibles.
export function renderCVDialog() {
  return `
    <dialog class="cv-dialog" id="cv-dialog" aria-labelledby="cv-dialog-title" aria-describedby="cv-dialog-message">
      <section class="cv-dialog-panel">
        <header class="cv-dialog-titlebar">
          <svg class="cv-dialog-logo" viewBox="0 0 24 28" aria-hidden="true">
            <path d="M12 1.5 21.2 6.8v14.4L12 26.5l-9.2-5.3V6.8L12 1.5Z" fill="none" stroke="currentColor" stroke-width="1.8"/>
            <text x="12" y="18" text-anchor="middle" fill="currentColor" font-size="14" font-family="monospace">k</text>
          </svg>
          <h2 id="cv-dialog-title">CV</h2>
        </header>
        <div class="cv-dialog-content">
          <p id="cv-dialog-message">¿Desea descargar el CV de Kevin Adair Martínez Yáñez?</p>
          <div class="cv-dialog-actions">
            <a class="cv-dialog-button cv-dialog-yes" id="cv-dialog-yes" href="assets/CV.pdf" download="CV.pdf">Sí</a>
            <button class="cv-dialog-button" id="cv-dialog-no" type="button">No</button>
          </div>
        </div>
      </section>
    </dialog>
  `;
}

export function initializeCVDialog(app) {
  const trigger = app.querySelector("[data-open-cv]");
  const dialog = app.querySelector("#cv-dialog");
  const panel = app.querySelector(".cv-dialog-panel");
  const confirmButton = app.querySelector("#cv-dialog-yes");
  const cancelButton = app.querySelector("#cv-dialog-no");

  if (!trigger || !dialog || !panel || !confirmButton || !cancelButton) {
    throw new Error("No se pudo inicializar el diálogo del CV: falta un elemento requerido.");
  }

  function closeDialog() {
    if (!dialog.open || dialog.dataset.transitioning === "true") return;

    dialog.dataset.transitioning = "true";
    panel.style.pointerEvents = "none";
    animateWindowOut(panel, () => {
      dialog.close();
      panel.style.pointerEvents = "";
      delete dialog.dataset.transitioning;
    });
  }

  function openCVDialog() {
    if (dialog.open) return;

    dialog.showModal();
    animateWindowIn(panel);
    cancelButton.focus();
  }

  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    openCVDialog();
  });

  cancelButton.addEventListener("click", closeDialog);
  confirmButton.addEventListener("click", closeDialog);
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDialog();
    }
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDialog();
  });

  return openCVDialog;
}
