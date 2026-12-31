import { renderFooter } from "./components/footer.js";
import { renderNavbar } from "./components/navbar.js";
import { initializeTerminal, renderTerminal } from "./components/terminal.js";
import { initializeVentana, renderVentana } from "./components/ventana.js";
import { initializeMinimizedWindows, renderMinimizedWindows } from "./components/minimized.js";
import { renderHome } from "./pages/home.js";

// La portada se compone en un único punto de montaje definido en index.html.
const app = document.querySelector("#app");

if (!app) {
  throw new Error('No se encontró el elemento de montaje "#app".');
}

app.innerHTML = `
  ${renderNavbar()}
  ${renderHome()}
  ${renderFooter()}
  ${renderTerminal()}
  ${renderVentana()}
  ${renderMinimizedWindows()}
`;

const minimizedWindows = initializeMinimizedWindows(app);
const openPortfolioWindow = initializeVentana(app, minimizedWindows);
initializeTerminal(app, openPortfolioWindow, minimizedWindows);
