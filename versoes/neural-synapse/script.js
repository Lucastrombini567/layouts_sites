const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const brainSpacer = document.getElementById("brain-spacer");
const revealElements = document.querySelectorAll("[data-reveal]");

/* Molduras neurais — fragmentos do cérebro viram bordas dos cards reais */
const frameOverlay = document.querySelector(".card-frame-overlay");
const frameTargets = Array.from(document.querySelectorAll("[data-neural-frame]"));
const SVG_NS = "http://www.w3.org/2000/svg";

const ensureFrame = (card) => {
  if (card._neuralFrame) return card._neuralFrame;
  const rect = document.createElementNS(SVG_NS, "rect");
  const radius = card.dataset.frameRadius || "20";
  rect.setAttribute("fill", "none");
  rect.setAttribute("stroke", "url(#frameGrad)");
  rect.setAttribute("stroke-width", "1.6");
  rect.setAttribute("stroke-linecap", "round");
  rect.setAttribute("stroke-linejoin", "round");
  rect.setAttribute("filter", "url(#frameGlow)");
  rect.setAttribute("pathLength", "100");
  rect.setAttribute("rx", radius);
  rect.setAttribute("ry", radius);
  rect.classList.add("neural-frame");
  frameOverlay.appendChild(rect);
  card._neuralFrame = rect;
  return rect;
};

const updateFramePositions = () => {
  if (!frameOverlay) return;
  for (const card of frameTargets) {
    const frame = card._neuralFrame;
    if (!frame) continue;
    const r = card.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) {
      frame.style.display = "none";
      continue;
    }
    frame.style.display = "";
    frame.setAttribute("x", r.left.toFixed(1));
    frame.setAttribute("y", r.top.toFixed(1));
    frame.setAttribute("width", r.width.toFixed(1));
    frame.setAttribute("height", r.height.toFixed(1));
  }
};

const syncOverlaySize = () => {
  if (!frameOverlay) return;
  frameOverlay.setAttribute("viewBox", `0 0 ${window.innerWidth} ${window.innerHeight}`);
};

let frameRafId = 0;
const scheduleFrameUpdate = () => {
  if (frameRafId) return;
  frameRafId = requestAnimationFrame(() => {
    frameRafId = 0;
    updateFramePositions();
  });
};

let frameObserver = null;
let framesArmed = false;

const armFrameObserver = () => {
  if (framesArmed || !frameOverlay || !frameTargets.length) return;
  framesArmed = true;

  frameObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.target._neuralFrame) {
          entry.target._neuralFrame.classList.add("is-drawn");
          frameObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  frameTargets.forEach((card) => frameObserver.observe(card));
};

if (frameOverlay && frameTargets.length) {
  frameTargets.forEach(ensureFrame);
  syncOverlaySize();
  updateFramePositions();

  window.addEventListener("scroll", scheduleFrameUpdate, { passive: true });
  window.addEventListener("resize", () => {
    syncOverlaySize();
    scheduleFrameUpdate();
  });
  window.addEventListener("load", scheduleFrameUpdate);
  window.addEventListener("pageshow", scheduleFrameUpdate);

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(scheduleFrameUpdate);
    ro.observe(document.body);
  }
}

let revealObserver;
let revealEnabled = false;

const enableRevealObserver = () => {
  if (revealEnabled) return;
  revealEnabled = true;

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.14,
      rootMargin: "0px 0px -36px 0px",
    }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
};

const counters = document.querySelectorAll("[data-counter]");

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const counter = entry.target;
      const target = Number(counter.dataset.counter);
      const duration = prefersReducedMotion ? 1 : 1200;
      const start = performance.now();

      const updateCounter = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const value = Math.floor(progress * target);
        counter.textContent = value.toString();

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
          return;
        }

        counter.textContent = target.toString();
      };

      requestAnimationFrame(updateCounter);
      counterObserver.unobserve(counter);
    });
  },
  { threshold: 0.8 }
);

counters.forEach((counter) => counterObserver.observe(counter));

const menuToggle = document.querySelector(".menu-toggle");
const menuLinks = document.querySelectorAll(".main-nav a");

menuToggle?.addEventListener("click", () => {
  const isOpen = document.body.classList.toggle("menu-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

menuLinks.forEach((link) => {
  link.addEventListener("click", () => {
    document.body.classList.remove("menu-open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

const layerButtons = document.querySelectorAll("[data-layer]");
const layerPanels = document.querySelectorAll("[data-layer-panel]");

layerButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const activeIndex = Number(button.dataset.layer);

    layerButtons.forEach((item, index) => {
      item.classList.toggle("active", index === activeIndex);
    });

    layerPanels.forEach((panel, index) => {
      panel.classList.toggle("active", index === activeIndex);
    });
  });
});

const slides = Array.from(document.querySelectorAll(".insight-slide"));
const dotsContainer = document.querySelector(".carousel-dots");
const prevButton = document.querySelector("[data-carousel-prev]");
const nextButton = document.querySelector("[data-carousel-next]");
let activeSlide = 0;
let carouselTimer;

slides.forEach((_, index) => {
  const dot = document.createElement("span");
  dot.classList.toggle("active", index === 0);
  dotsContainer?.appendChild(dot);
});

const dots = Array.from(document.querySelectorAll(".carousel-dots span"));

const showSlide = (index) => {
  activeSlide = (index + slides.length) % slides.length;

  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("active", slideIndex === activeSlide);
  });

  dots.forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === activeSlide);
  });
};

const restartCarousel = () => {
  if (prefersReducedMotion) return;
  window.clearInterval(carouselTimer);
  carouselTimer = window.setInterval(() => showSlide(activeSlide + 1), 5000);
};

prevButton?.addEventListener("click", () => {
  showSlide(activeSlide - 1);
  restartCarousel();
});

nextButton?.addEventListener("click", () => {
  showSlide(activeSlide + 1);
  restartCarousel();
});

dots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    showSlide(index);
    restartCarousel();
  });
});

restartCarousel();

const trustSlides = Array.from(document.querySelectorAll(".trust-slide"));
let activeTrustSlide = 0;

if (!prefersReducedMotion && trustSlides.length > 1) {
  window.setInterval(() => {
    activeTrustSlide = (activeTrustSlide + 1) % trustSlides.length;
    trustSlides.forEach((slide, index) => {
      slide.classList.toggle("active", index === activeTrustSlide);
    });
  }, 4200);
}

const leadForm = document.querySelector(".lead-form");
const formFeedback = document.querySelector(".form-feedback");

leadForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!leadForm.checkValidity()) {
    leadForm.reportValidity();
    return;
  }

  const formData = new FormData(leadForm);
  const name = formData.get("nome")?.toString().trim().split(" ")[0] || "Obrigado";

  formFeedback.textContent = `${name}, sua solicitação foi registrada. Em breve nossa equipe entrará em contato.`;
  leadForm.reset();
});

/* Sequência do cérebro + revelação do layout */
const settleBrainIntro = () => {
  document.body.classList.remove("ns-brain-intro");
  document.body.classList.add("brain-reduced");
  brainSpacer?.classList.add("brain-collapsed");
  enableRevealObserver();
  armFrameObserver();
  scheduleFrameUpdate();
};

if (prefersReducedMotion || !brainSpacer) {
  settleBrainIntro();
} else {
  let collapsed = false;
  let rafId = 0;

  const updateBrainScroll = () => {
    if (collapsed) return;

    const spacerHeight = brainSpacer.offsetHeight;
    if (spacerHeight < 8) return;

    const scrollable = Math.max(1, spacerHeight - window.innerHeight);
    const rect = brainSpacer.getBoundingClientRect();
    const scrolled = Math.min(Math.max(-rect.top, 0), scrollable);
    const progress = scrolled / scrollable;

    if (progress > 0.5) {
      enableRevealObserver();
    }

    if (progress > 0.08) {
      brainSpacer.classList.add("is-shattering");
    } else {
      brainSpacer.classList.remove("is-shattering");
    }

    if (progress > 0.58) {
      document.body.classList.add("ns-main-live");
      armFrameObserver();
    } else {
      document.body.classList.remove("ns-main-live");
    }

    if (progress > 0.72) {
      brainSpacer.classList.add("brain-complete");
    } else {
      brainSpacer.classList.remove("brain-complete");
    }

    if (progress > 0.9) {
      collapsed = true;
      brainSpacer.classList.add("brain-collapsed");
      document.body.classList.remove("ns-brain-intro");
      enableRevealObserver();
      scheduleFrameUpdate();
    }
  };

  const scheduleBrain = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      updateBrainScroll();
    });
  };

  window.addEventListener("scroll", scheduleBrain, { passive: true });
  document.addEventListener("scroll", scheduleBrain, { passive: true });
  window.addEventListener("resize", scheduleBrain, { passive: true });
  window.addEventListener("load", scheduleBrain);
  window.addEventListener("pageshow", scheduleBrain);
  scheduleBrain();
  requestAnimationFrame(scheduleBrain);
}
