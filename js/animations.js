// GSAP es opcional: con movimiento reducido o sin el CDN, la interfaz sigue igual.
function getGsap() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return null;
  return window.gsap || null;
}

export function animatePageEntrance(app) {
  const gsap = getGsap();
  if (!gsap) return;

  const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
  timeline.from(
    app.querySelectorAll(":scope > header > a, :scope > header nav li"),
    { y: -44, autoAlpha: 0, duration: 0.95, stagger: 0.12, ease: "back.out(1.4)" }
  );
  timeline.from(
    app.querySelector("#terminal-trigger"),
    { y: 34, scale: 0.62, autoAlpha: 0, duration: 1.1, ease: "back.out(1.55)" },
    "-=0.25"
  );

  const note = app.querySelector("#home > div:first-child > div > span");
  const arrowPaths = app.querySelectorAll("#home > div:first-child > div > svg path");
  if (note) {
    timeline.from(note, { x: -24, autoAlpha: 0, duration: 0.8 }, "-=0.15");
  }

  arrowPaths.forEach((path) => {
    const length = path.getTotalLength();
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
    timeline.to(
      path,
      { strokeDashoffset: 0, duration: 0.85, clearProps: "strokeDasharray,strokeDashoffset" },
      "-=0.2"
    );
  });

  timeline.from(
    app.querySelectorAll("#home h1, #home > p"),
    { y: 48, autoAlpha: 0, duration: 0.9, stagger: 0.18 },
    "-=0.15"
  );
  timeline.from(
    app.querySelectorAll("footer a"),
    { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.12 },
    "-=0.2"
  );
}

export function animateWindowIn(panel) {
  const gsap = getGsap();
  if (!gsap) return;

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
}

export function animateWindowOut(panel, onComplete) {
  const gsap = getGsap();
  if (!gsap) {
    onComplete();
    return;
  }

  gsap.killTweensOf(panel);
  gsap.to(panel, {
    autoAlpha: 0,
    scale: 0.86,
    y: 20,
    duration: 0.42,
    ease: "power2.in",
    onComplete
  });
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
    ".terminal-directory"
  ].join(",");

  function animateTarget(target, active) {
    if (!(target instanceof Element)) return;
    const element = target.closest(selector);
    if (!element) return;

    const isSocialLink = Boolean(element.closest("footer a"));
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
