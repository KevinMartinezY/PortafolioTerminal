export const FORZAR_ANIMACIONES = true;

// GSAP es opcional; si falta o falla, se limpian sus estilos y se muestra el contenido.
function getGsap() {
  if (!FORZAR_ANIMACIONES && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return null;
  return window.gsap || null;
}

function clearAnimationStyles(elements) {
  elements.forEach((element) => {
    element.style.removeProperty("opacity");
    element.style.removeProperty("visibility");
    element.style.removeProperty("transform");
    element.style.removeProperty("filter");
    element.style.removeProperty("stroke-dasharray");
    element.style.removeProperty("stroke-dashoffset");
  });
}

function showPageImmediately(app) {
  clearAnimationStyles(app.querySelectorAll(
    ":scope > header a, :scope > header nav li, #terminal-trigger, .home-terminal-note, " +
    ".home-terminal-arrow path, .home-terminal-arrow-mobile path, #home h1, #home > p, footer a"
  ));
}

function showPanelImmediately(panel) {
  clearAnimationStyles([panel]);
}

function getPageEntranceTargets(app) {
  return {
    navigation: app.querySelectorAll(":scope > header > a, :scope > header nav li"),
    profile: app.querySelector("#terminal-trigger"),
    note: app.querySelector(".home-terminal-note"),
    arrowPaths: app.querySelectorAll(".home-terminal-arrow path, .home-terminal-arrow-mobile path"),
    headings: app.querySelectorAll("#home h1, #home > p"),
    footerLinks: app.querySelectorAll("footer a")
  };
}

export function preparePageEntrance(app) {
  const gsap = getGsap();
  if (!gsap) {
    showPageImmediately(app);
    return false;
  }

  try {
    const targets = getPageEntranceTargets(app);
    gsap.set(targets.navigation, { y: -44, autoAlpha: 0 });
    if (targets.profile) gsap.set(targets.profile, { y: 34, scale: 0.62, autoAlpha: 0 });
    if (targets.note) gsap.set(targets.note, { x: -24, autoAlpha: 0 });
    targets.arrowPaths.forEach((path) => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
    });
    gsap.set(targets.headings, { y: 48, autoAlpha: 0 });
    gsap.set(targets.footerLinks, { y: 30, autoAlpha: 0 });
    return true;
  } catch (error) {
    console.error("Falló la preparación de la animación de entrada; se mostrará la portada.", error);
    showPageImmediately(app);
    return false;
  }
}

export function animatePageEntrance(app, isPrepared = false) {
  const gsap = getGsap();
  if (!gsap || !isPrepared) {
    showPageImmediately(app);
    return;
  }

  let timeline;
  try {
    const targets = getPageEntranceTargets(app);
    timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    timeline.to(
      targets.navigation,
      { y: 0, autoAlpha: 1, duration: 0.95, stagger: 0.12, ease: "back.out(1.4)" }
    );
    if (targets.profile) {
      timeline.to(
        targets.profile,
        { y: 0, scale: 1, autoAlpha: 1, duration: 1.1, ease: "back.out(1.55)" },
        "-=0.25"
      );
    }
    if (targets.note) {
      timeline.to(targets.note, { x: 0, autoAlpha: 1, duration: 0.8 }, "-=0.15");
    }
    targets.arrowPaths.forEach((path) => {
      timeline.to(
        path,
        { strokeDashoffset: 0, duration: 0.85, clearProps: "strokeDasharray,strokeDashoffset" },
        "-=0.2"
      );
    });
    timeline.to(
      targets.headings,
      { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.18 },
      "-=0.15"
    );
    timeline.to(
      targets.footerLinks,
      { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.12 },
      "-=0.2"
    );
  } catch (error) {
    console.error("Falló la animación de entrada; se mostrará la portada sin animación.", error);
    try {
      timeline?.kill();
    } catch (cleanupError) {
      console.error("No se pudo detener la animación fallida de entrada.", cleanupError);
    }
    showPageImmediately(app);
  }
}

export function animateWindowIn(panel) {
  const gsap = getGsap();
  if (!gsap) {
    showPanelImmediately(panel);
    return;
  }

  try {
    gsap.killTweensOf(panel);
    gsap.fromTo(
      panel,
      { autoAlpha: 0, scale: 0.76, y: 36 },
      {
        autoAlpha: 1,
        scale: 1,
        y: 0,
        duration: 0.88,
        ease: "back.out(1.45)",
        clearProps: "opacity,visibility,transform"
      }
    );
  } catch (error) {
    console.error("Falló la animación de apertura; se mostrará la ventana sin animación.", error);
    showPanelImmediately(panel);
  }
}

export function animateWindowOut(panel, onComplete) {
  const gsap = getGsap();
  if (!gsap) {
    showPanelImmediately(panel);
    onComplete();
    return;
  }

  try {
    gsap.killTweensOf(panel);
    gsap.to(panel, {
      autoAlpha: 0,
      scale: 0.86,
      y: 20,
      duration: 0.42,
      ease: "power2.in",
      onComplete
    });
  } catch (error) {
    console.error("Falló la animación de cierre; se cerrará la ventana sin animación.", error);
    showPanelImmediately(panel);
    onComplete();
  }
}

export function initializeHoverAnimations(app) {
  const gsap = getGsap();
  if (!gsap) return;

  const selector = [
    "[data-brand]",
    "[data-open-window]",
    "[data-open-cv]",
    "#terminal-trigger",
    "footer a",
    ".portfolio-project-link",
    ".portfolio-contact-link",
    ".portfolio-link",
    ".minimized-window-tab",
    ".portfolio-desktop-item",
    ".terminal-entry"
  ].join(",");

  function animateTarget(target, active) {
    if (!(target instanceof Element)) return;
    const element = target.closest(selector);
    if (!element) return;

    const isSocialLink = Boolean(element.closest("footer a"));
    try {
      if (isSocialLink) {
        gsap.to(element, active
          ? { x: 1.5, rotation: 2, duration: 0.07, repeat: 5, yoyo: true, ease: "sine.inOut", overwrite: "auto" }
          : { x: 0, rotation: 0, duration: 0.16, ease: "power2.out", overwrite: "auto" });
        return;
      }

      const isBrand = element.matches("[data-brand]");
      const isProfile = element.id === "terminal-trigger";
      gsap.to(element, {
        y: active ? -3 : 0,
        scale: active ? (isBrand ? 1.12 : isProfile ? 1.045 : 1.035) : 1,
        rotation: active && isBrand ? 7 : 0,
        filter: active
          ? isBrand
            ? "drop-shadow(0 0 8px rgba(57, 255, 20, 0.75))"
            : "brightness(1.25) drop-shadow(0 0 7px rgba(245, 245, 245, 0.35))"
          : "brightness(1)",
        duration: 0.32,
        ease: "back.out(1.5)",
        overwrite: "auto"
      });
    } catch (error) {
      console.error("Falló una animación de interacción; se restablecerá el elemento.", error);
      showPanelImmediately(element);
    }
  }

  app.addEventListener("pointerover", (event) => {
    if (event.target instanceof Element && event.target.closest(selector)) {
      const element = event.target.closest(selector);
      const related = event.relatedTarget;
      if (element && (!(related instanceof Node) || !element.contains(related))) {
        animateTarget(element, true);
      }
    }
  });
  app.addEventListener("pointerout", (event) => {
    if (event.target instanceof Element && event.target.closest(selector)) {
      const element = event.target.closest(selector);
      const related = event.relatedTarget;
      if (element && (!(related instanceof Node) || !element.contains(related))) {
        animateTarget(element, false);
      }
    }
  });
  app.addEventListener("focusin", (event) => animateTarget(event.target, true));
  app.addEventListener("focusout", (event) => animateTarget(event.target, false));
}
