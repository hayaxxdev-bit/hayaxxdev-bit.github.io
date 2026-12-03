/**
 * interactions.ts — logika interaksi saja. Styling ada di CSS.
 * Prinsip performa: tulis transform langsung ke elemen (bukan ke :root),
 * satu rAF per frame, loop berhenti saat tidak ada gerakan.
 */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Dikirim oleh project-catalog.ts setelah kartu dirender (juga saat coba lagi). */
const CATALOG_RENDERED_EVENT = "catalog:rendered";
const HOVERABLE_SELECTOR = "a, button, [data-tilt]";
const MAX_TILT_DEGREES = 6;
const TILT_PERSPECTIVE_PX = 900;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

function closestMatch(target: EventTarget | null, selector: string): Element | null {
  return target instanceof Element ? target.closest(selector) : null;
}

/**
 * Pelacak pointer bersama untuk efek tilt dan magnetic.
 * - ukuran elemen dibaca sekali saat pointer masuk (bukan tiap gerakan,
 *   dan sebelum transform mengubah hasil pengukuran)
 * - satu rAF per frame, memakai koordinat terbaru
 */
function trackPointerOn(
  element: HTMLElement,
  onFrame: (clientX: number, clientY: number, bounds: DOMRect) => void,
  onLeave: () => void,
): void {
  let frameId = 0;
  let bounds: DOMRect | null = null;
  let latestX = 0;
  let latestY = 0;

  element.addEventListener("pointerenter", () => {
    bounds = element.getBoundingClientRect();
  });

  element.addEventListener(
    "pointermove",
    (event) => {
      latestX = event.clientX;
      latestY = event.clientY;

      if (!bounds || frameId) return;

      const measuredBounds = bounds;

      frameId = requestAnimationFrame(() => {
        frameId = 0;
        onFrame(latestX, latestY, measuredBounds);
      });
    },
    { passive: true },
  );

  element.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frameId);
    frameId = 0;
    bounds = null;
    onLeave();
  });
}

/* ---------- 1. Reveal saat load + scroll ---------- */
function initReveal(): void {
  const items = document.querySelectorAll<HTMLElement>("[data-reveal]");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((item) => { item.classList.add("is-visible"); });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.1 },
  );

  items.forEach((item) => { observer.observe(item); });
}

/* ---------- 2. Kursor + spotlight ---------- */
function initPointerFx(): void {
  if (!finePointer) return;

  const dot = document.querySelector<HTMLElement>(".cursor--dot");
  const ring = document.querySelector<HTMLElement>(".cursor--ring");
  const spot = document.querySelector<HTMLElement>(".bg-spotlight");

  // Catatan: ketiga elemen wajib ada. Kalau .cursor--dot / .cursor--ring tidak
  // dibuat di HTML maupun oleh skrip lain, spotlight juga tidak pernah aktif.
  if (!dot || !ring || !spot) return;

  let targetX = 0;
  let targetY = 0;
  let ringX = 0;
  let ringY = 0;
  let spotX = 0;
  let spotY = 0;
  let running = false;

  const tick = (): void => {
    ringX += (targetX - ringX) * 0.4;
    ringY += (targetY - ringY) * 0.4;
    spotX += (targetX - spotX) * 0.22;
    spotY += (targetY - spotY) * 0.22;

    dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    spot.style.transform = `translate3d(${spotX}px, ${spotY}px, 0)`;

    const remainingDistance =
      Math.abs(targetX - spotX) +
      Math.abs(targetY - spotY) +
      Math.abs(targetX - ringX) +
      Math.abs(targetY - ringY);

    if (remainingDistance < 0.5) {
      running = false;
      return;
    }

    requestAnimationFrame(tick);
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;

      if (!document.body.classList.contains("has-pointer")) {
        // posisi awal langsung di kursor, tanpa meluncur dari pojok
        ringX = spotX = targetX = event.clientX;
        ringY = spotY = targetY = event.clientY;
        document.body.classList.add("has-pointer");
      }

      targetX = event.clientX;
      targetY = event.clientY;

      if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
    },
    { passive: true },
  );

  document.documentElement.addEventListener("pointerleave", () => {
    document.body.classList.remove("has-pointer");
  });
  document.addEventListener("pointerdown", () => { document.body.classList.add("cursor-down"); });
  document.addEventListener("pointerup", () => { document.body.classList.remove("cursor-down"); });

  document.addEventListener("pointerover", (event) => {
    if (closestMatch(event.target, HOVERABLE_SELECTOR)) {
      document.body.classList.add("cursor-hover");
    }
  });
  document.addEventListener("pointerout", (event) => {
    if (closestMatch(event.target, HOVERABLE_SELECTOR)) {
      document.body.classList.remove("cursor-hover");
    }
  });
}

/* ---------- 3. Tombol magnetik ---------- */
function initMagnetic(): void {
  if (!finePointer || reduceMotion) return;

  document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((element) => {
    trackPointerOn(
      element,
      (clientX, clientY, bounds) => {
        const offsetX = clientX - (bounds.left + bounds.width / 2);
        const offsetY = clientY - (bounds.top + bounds.height / 2);

        element.style.transform = `translate3d(${offsetX * 0.25}px, ${offsetY * 0.25}px, 0)`;
      },
      () => {
        element.style.transform = "";
      },
    );
  });
}

/* ---------- 4. Kartu: tilt + glow ---------- */
const boundTiltCards = new WeakSet<HTMLElement>();

function bindTiltCards(): void {
  document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((card) => {
    if (boundTiltCards.has(card)) return;
    boundTiltCards.add(card);

    trackPointerOn(
      card,
      (clientX, clientY, bounds) => {
        const x = clamp((clientX - bounds.left) / bounds.width, 0, 1);
        const y = clamp((clientY - bounds.top) / bounds.height, 0, 1);

        card.style.setProperty("--px", `${x * 100}%`);
        card.style.setProperty("--py", `${y * 100}%`);

        if (reduceMotion) return;

        const rotateX = (0.5 - y) * 2 * MAX_TILT_DEGREES;
        const rotateY = (x - 0.5) * 2 * MAX_TILT_DEGREES;

        // perspective() wajib agar rotasi terlihat 3D, bukan sekadar miring datar
        card.style.transform = `perspective(${TILT_PERSPECTIVE_PX}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      },
      () => {
        card.style.transform = "";
      },
    );
  });
}

function initTilt(): void {
  if (!finePointer) return;

  bindTiltCards();

  // Kartu Karya dirender ulang oleh project-catalog (misalnya setelah coba lagi)
  document.addEventListener(CATALOG_RENDERED_EVENT, bindTiltCards);
}

/* ---------- 5. Ripple ---------- */
function initRipple(): void {
  if (reduceMotion) return;

  document.querySelectorAll<HTMLElement>("[data-ripple]").forEach((element) => {
    element.addEventListener("pointerdown", (event) => {
      const bounds = element.getBoundingClientRect();
      const ripple = document.createElement("span");

      ripple.className = "ripple";
      ripple.style.left = `${event.clientX - bounds.left}px`;
      ripple.style.top = `${event.clientY - bounds.top}px`;

      element.appendChild(ripple);
      ripple.addEventListener("animationend", () => { ripple.remove(); }, { once: true });
    });
  });
}

/* ---------- Init ---------- */
let hasInitialized = false;

export function initInteractions(): void {
  if (hasInitialized) return;
  hasInitialized = true;

  initReveal();
  initPointerFx();
  initMagnetic();
  initTilt();
  initRipple();

  requestAnimationFrame(() => { document.body.classList.add("is-loaded"); });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initInteractions);
} else {
  initInteractions();
}