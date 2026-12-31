// Navegación principal de la portada.
export function renderNavbar() {
  return `
    <header class="container-fluid d-flex justify-content-between align-items-center py-4 px-4 px-md-5 position-absolute top-0 start-0">
      <a class="text-white text-decoration-none fs-2 fw-semibold" href="#home" aria-label="Kevin Martinez, inicio">k</a>
      <nav aria-label="Navegación principal">
        <ul class="list-unstyled d-flex align-items-center gap-3 gap-md-4 mb-0">
          <li><a class="text-white text-decoration-none" href="#">CV</a></li>
          <li><a class="text-white text-decoration-none" href="#work" data-open-window="work">Work</a></li>
          <li><a class="text-white text-decoration-none" href="#about" data-open-window="about">About</a></li>
          <li><a class="text-white text-decoration-none" href="#contact" data-open-window="contact">Contact</a></li>
        </ul>
      </nav>
    </header>
  `;
}
