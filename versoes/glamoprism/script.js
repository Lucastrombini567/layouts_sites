const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const revealElements = document.querySelectorAll("[data-reveal]");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.16,
    rootMargin: "0px 0px -40px 0px",
  }
);

revealElements.forEach((element) => revealObserver.observe(element));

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
