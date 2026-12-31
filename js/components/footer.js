// Contactos e iconos de redes sociales en la esquina inferior izquierda.
export function renderFooter() {
  return `
    <footer class="position-fixed bottom-0 start-0 p-4 p-md-5" aria-label="Contacto">
      <ul class="list-unstyled d-flex align-items-center gap-3 mb-0">
        <li>
          <a class="text-white-50" href="https://github.com/KevinMartinezY" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.5-1.3-1.24-1.65-1.24-1.65-1.01-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15 1 .1.76 2.13 3.19 1.63.1-.73.39-1.22.7-1.5-2.47-.28-5.07-1.24-5.07-5.5 0-1.22.43-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.05-1.15 3.05-1.15.61 1.54.23 2.68.12 2.96.71.78 1.14 1.78 1.14 3.01 0 4.27-2.6 5.21-5.08 5.48.4.35.75 1.02.75 2.06v3.03c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/>
            </svg>
            <span class="visually-hidden">GitHub</span>
          </a>
        </li>
        <li>
          <a class="text-white-50" href="https://www.linkedin.com/in/kevinmartinezy" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M5.2 3.2a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4ZM3.3 9h3.8v12H3.3V9Zm6.2 0h3.7v1.64h.05A4.06 4.06 0 0 1 17 8.42c3.98 0 4.72 2.62 4.72 6.03V21h-3.86v-5.81c0-1.39-.02-3.18-1.94-3.18-1.94 0-2.24 1.51-2.24 3.08V21H9.5V9Z"/>
            </svg>
            <span class="visually-hidden">LinkedIn</span>
          </a>
        </li>
        <li>
          <a class="text-white-50" href="mailto:kevinadairmtzyanez@gmail.com" aria-label="Correo electrónico">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm9 8.1L21 7H3l9 6.1Zm0 2.4L3 9.2V17h18V9.2l-9 6.3Z"/>
            </svg>
            <span class="visually-hidden">Correo electrónico</span>
          </a>
        </li>
        <li>
          <a class="text-white-50" href="tel:+525573827932" aria-label="Teléfono">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.8a2 2 0 0 1-.45 2.11L8.08 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.57 2.8.69A2 2 0 0 1 22 16.92Z"/>
            </svg>
            <span class="visually-hidden">Teléfono</span>
          </a>
        </li>
      </ul>
    </footer>
  `;
}
