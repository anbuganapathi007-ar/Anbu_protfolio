
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const yearElement = document.getElementById("year");
const typingText = document.getElementById("typingText");

// Mobile navigation
menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("active");
});

// Close menu after clicking a navigation link
document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("active");
  });
});

// Automatically update copyright year
yearElement.textContent = new Date().getFullYear();

// Simple role text animation
const roles = [
  "Web Developer",
  "Creative Thinker",
  "Frontend Developer"
];

let roleIndex = 0;

function changeRole() {
  roleIndex = (roleIndex + 1) % roles.length;
  typingText.style.opacity = "0";

  setTimeout(() => {
    typingText.textContent = roles[roleIndex];
    typingText.style.opacity = "1";
  }, 250);
}

typingText.style.transition = "opacity 0.25s ease";
setInterval(changeRole, 2500);

// 3D tilt effect on profile photo
const heroVisual = document.querySelector(".hero-visual");
const photoFrame = document.querySelector(".photo-frame");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (heroVisual && photoFrame && !reduceMotion) {
  heroVisual.addEventListener("mousemove", (e) => {
    const r = heroVisual.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const rotY = (x - 0.5) * 26;
    const rotX = (0.5 - y) * 22;
    photoFrame.classList.remove("reset");
    photoFrame.classList.add("is-tilting");
    photoFrame.style.transform =
      `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.04)`;
    photoFrame.style.setProperty("--mx", `${x * 100}%`);
    photoFrame.style.setProperty("--my", `${y * 100}%`);
  });

  heroVisual.addEventListener("mouseleave", () => {
    photoFrame.classList.add("reset");
    photoFrame.classList.remove("is-tilting");
    photoFrame.style.transform = "rotateX(0) rotateY(0) scale(1)";
  });
}


/* Cinematic scroll reveal + interactive 3D cards */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealTargets = document.querySelectorAll(
    ".hero-content, .hero-visual, .section-heading, .about-card, .skill-card, .project-card, .contact-box"
  );

  revealTargets.forEach((el, index) => {
    el.classList.add("reveal");
    if (el.classList.contains("skill-card") || el.classList.contains("project-card")) {
      el.style.transitionDelay = `${(index % 3) * 90}ms`;
    }
  });

  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.13 });
    revealTargets.forEach(el => observer.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add("is-visible"));
  }

  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".skill-card, .project-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--spot-x", `${x * 100}%`);
        card.style.setProperty("--spot-y", `${y * 100}%`);
        const rx = (0.5 - y) * 5;
        const ry = (x - 0.5) * 7;
        card.style.transform = `translateY(-8px) perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }
})();
