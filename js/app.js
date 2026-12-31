import { renderFooter } from "./components/footer.js";
import { renderNavbar } from "./components/navbar.js";
import { initializeTerminal, renderTerminal } from "./components/terminal.js";
import { initializeVentana, renderVentana } from "./components/ventana.js";
import { initializeMinimizedWindows, renderMinimizedWindows } from "./components/minimized.js";
import { renderHome } from "./pages/home.js";
import {
  animatePageEntrance,
  FORZAR_ANIMACIONES,
  initializeHoverAnimations,
  preparePageEntrance
} from "./animations.js";
import { initializeCVDialog, renderCVDialog } from "./components/cv-dialog.js";
import { initializeBootScreen, renderBootScreen } from "./components/boot-screen.js";

// La portada se compone en un único punto de montaje definido en index.html.
const app = document.querySelector("#app");

if (!app) {
  throw new Error('No se encontró el elemento de montaje "#app".');
}

document.documentElement.classList.toggle("forzar-animaciones", FORZAR_ANIMACIONES);

app.innerHTML = `
  ${renderBootScreen()}
  ${renderNavbar()}
  ${renderHome()}
  ${renderFooter()}
  ${renderTerminal()}
  ${renderVentana()}
  ${renderMinimizedWindows()}
  ${renderCVDialog()}
`;

const minimizedWindows = initializeMinimizedWindows(app);
const openCVDialog = initializeCVDialog(app);
const openPortfolioWindow = initializeVentana(app, minimizedWindows, openCVDialog);
initializeTerminal(app, openPortfolioWindow, minimizedWindows);
initializeHoverAnimations(app);
const pageEntrancePrepared = preparePageEntrance(app);
initializeBootScreen(app)
  .catch((error) => {
    console.error("Falló la pantalla de arranque; se continúa con la portada.", error);
  })
  .then(() => animatePageEntrance(app, pageEntrancePrepared));
