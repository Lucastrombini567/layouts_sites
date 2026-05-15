const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16, rootMargin: "0px 0px -50px 0px" }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (prefersReducedMotion) return;

    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateX = ((y / rect.height) - 0.5) * -12;
    const rotateY = ((x / rect.width) - 0.5) * 12;

    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(16px)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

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
  formFeedback.textContent = `${name}, solicitação enviada para ativação da demo executiva.`;
  leadForm.reset();
});

const canvas = document.querySelector(".particle-canvas");
const context = canvas?.getContext("2d");
let particles = [];
let width = 0;
let height = 0;
let animationFrame;

const createParticles = () => {
  if (!canvas || !context) return;

  width = canvas.width = window.innerWidth * window.devicePixelRatio;
  height = canvas.height = window.innerHeight * window.devicePixelRatio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;

  const total = Math.min(90, Math.floor(window.innerWidth / 16));
  particles = Array.from({ length: total }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: (Math.random() * 1.8 + 0.7) * window.devicePixelRatio,
    vx: (Math.random() - 0.5) * 0.35 * window.devicePixelRatio,
    vy: (Math.random() - 0.5) * 0.35 * window.devicePixelRatio,
  }));
};

const drawParticles = () => {
  if (!canvas || !context || prefersReducedMotion) return;

  context.clearRect(0, 0, width, height);

  particles.forEach((particle, index) => {
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.x < 0 || particle.x > width) particle.vx *= -1;
    if (particle.y < 0 || particle.y > height) particle.vy *= -1;

    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fillStyle = "rgba(45, 245, 255, 0.55)";
    context.fill();

    for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
      const next = particles[nextIndex];
      const distance = Math.hypot(particle.x - next.x, particle.y - next.y);
      const maxDistance = 130 * window.devicePixelRatio;

      if (distance < maxDistance) {
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(next.x, next.y);
        context.strokeStyle = `rgba(45, 245, 255, ${0.16 * (1 - distance / maxDistance)})`;
        context.lineWidth = window.devicePixelRatio;
        context.stroke();
      }
    }
  });

  animationFrame = requestAnimationFrame(drawParticles);
};

if (canvas && context && !prefersReducedMotion) {
  createParticles();
  drawParticles();

  window.addEventListener("resize", () => {
    window.cancelAnimationFrame(animationFrame);
    createParticles();
    drawParticles();
  });
}
