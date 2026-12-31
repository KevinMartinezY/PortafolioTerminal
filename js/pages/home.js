// Portada estática; la entrada a la terminal se conectará cuando esa sección exista.
export function renderHome() {
  return `
    <main id="home" class="container min-vh-100 d-flex flex-column justify-content-center align-items-center text-center text-white">
      <div class="d-flex align-items-center justify-content-center gap-3 gap-md-4">
        <button class="home-terminal-annotation" id="terminal-annotation-trigger" type="button" aria-label="Haz clic aquí para entrar a la terminal" style="width: 190px; height: 150px;">
          <span class="position-absolute text-white-50 home-terminal-note">
            Haz clic aquí para entrar a la terminal!!!
          </span>
          <svg class="position-absolute bottom-0 end-0 home-terminal-arrow" width="150" height="105" viewBox="0 0 150 105" fill="none" aria-hidden="true">
            <path d="M31 12C49 2 62 10 62 39C62 61 56 83 72 85C92 88 119 64 143 34" stroke="#888" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="m141 50 2-16-15 6" stroke="#888" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <svg class="position-absolute home-terminal-arrow-mobile" width="30" height="36" viewBox="0 0 30 36" fill="none" aria-hidden="true">
            <path d="M15 2C13 10 16 18 15 29M7 21 15 31l8-10" stroke="#888" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="terminal-trigger" id="terminal-trigger" type="button" aria-label="Abrir terminal">
          <img class="rounded-circle border border-secondary" src="assets/gusanito.png" alt="" width="160" height="160" style="object-fit: cover;">
        </button>
      </div>
      <h1 class="mt-4 mb-1">Kevin Martinez</h1>
      <p class="fs-4 mb-0">Desarrollador Java Full Stack</p>
    </main>
  `;
}
