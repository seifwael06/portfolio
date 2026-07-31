// ---------- Page load fade-in ----------
window.addEventListener("load", () => {
  document.body.classList.remove("is-loading");
});


const blueprint = document.getElementById("blueprint");
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
let ticking = false;

function updateParallax() {
  const y = window.scrollY;
  if (!reduceMotion) {
    blueprint.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
  }
  ticking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  },
  { passive: true },
);


const progressBar = document.getElementById("progressBar");

function updateProgressBar() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = progress + "%";
}

window.addEventListener("scroll", updateProgressBar, { passive: true });
window.addEventListener("resize", updateProgressBar);
updateProgressBar();


const backToTop = document.getElementById("backToTop");

function toggleBackToTop() {
  if (window.scrollY > 480) {
    backToTop.classList.add("is-visible");
  } else {
    backToTop.classList.remove("is-visible");
  }
}

window.addEventListener("scroll", toggleBackToTop, { passive: true });
toggleBackToTop();

backToTop.addEventListener("click", () => {
  smoothScrollTo(0, 700);
});


function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function smoothScrollTo(targetY, duration = 800) {
  if (reduceMotion) {
    window.scrollTo(0, targetY);
    return;
  }
  const startY = window.scrollY;
  const distance = targetY - startY;
  const startTime = performance.now();

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeInOutCubic(progress);
    window.scrollTo(0, startY + distance * eased);
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }
  requestAnimationFrame(step);
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const targetId = link.getAttribute("href");
    if (targetId.length < 2) return;
    const target = document.querySelector(targetId);
    if (!target) return;
    e.preventDefault();
    const navHeight = 90;
    const targetY =
      target.getBoundingClientRect().top + window.scrollY - navHeight;
    smoothScrollTo(Math.max(targetY, 0), 800);
    history.pushState(null, "", targetId);
  });
});


const navLinks = document.querySelectorAll(".nav-links a[data-nav]");
const watchedSections = ["about", "experience", "projects", "skills", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

function setActiveNav(id) {
  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.dataset.nav === id);
  });
}

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id === "contact" ? "contact" : entry.target.id;
        setActiveNav(id === "contact" ? "contact" : id);
      }
    });
  },
  { rootMargin: "-40% 0px -50% 0px", threshold: 0 },
);

watchedSections.forEach((section) => navObserver.observe(section));

// ---------- Button ripple effect ----------
document.querySelectorAll("[data-btn]").forEach((btn) => {
  btn.addEventListener("click", function (e) {
    const rect = this.getBoundingClientRect();
    const ripple = document.createElement("span");
    const size = Math.max(rect.width, rect.height);
    ripple.classList.add("ripple");
    ripple.style.width = ripple.style.height = size + "px";
    ripple.style.left = e.clientX - rect.left - size / 2 + "px";
    ripple.style.top = e.clientY - rect.top - size / 2 + "px";
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  });
});

// ---------- Reveal-on-scroll for major blocks ----------
const revealTargets = document.querySelectorAll("section .wrap > *");
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = 1;
        entry.target.style.transform = "translateY(0) scale(1)";
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);

revealTargets.forEach((el) => {
  el.style.opacity = 0;
  el.style.transform = "translateY(24px) scale(0.98)";
  el.style.transition =
    "opacity .7s cubic-bezier(.22,1,.36,1), transform .7s cubic-bezier(.22,1,.36,1)";
  io.observe(el);
});

// ---------- Click-press feedback on all interactive elements ----------
document.querySelectorAll("a, button").forEach((el) => {
  el.addEventListener("mousedown", () => {
    el.style.transform = (el.style.transform || "") + " scale(0.96)";
  });
  el.addEventListener("mouseup", () => {
    el.style.transform = el.style.transform.replace(" scale(0.96)", "");
  });
  el.addEventListener("mouseleave", () => {
    el.style.transform = el.style.transform.replace(" scale(0.96)", "");
  });
});
