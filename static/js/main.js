// ==========================================================================
// Theme toggle
// ==========================================================================
function setupTheme() {
  const btn = document.getElementById("themeToggle");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  });
}

// ==========================================================================
// Mobile nav
// ==========================================================================
function setupMobileNav() {
  const hamburger = document.getElementById("hamburger");
  const links = document.getElementById("navLinks");
  if (!hamburger || !links) return;

  hamburger.addEventListener("click", () => {
    const isOpen = links.classList.toggle("open");
    hamburger.setAttribute("aria-expanded", String(isOpen));
  });

  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
    })
  );
}

// ==========================================================================
// Scroll progress bar + scrollspy + back-to-top
// ==========================================================================
function setupScrollUI() {
  const progressBar = document.getElementById("progressBar");
  const backToTop = document.getElementById("backToTop");
  const navLinks = document.querySelectorAll(".nav__links a");
  const sections = ["about", "skills", "projects", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function onScroll() {
    const doc = document.documentElement;
    const scrolled = doc.scrollTop;
    const max = doc.scrollHeight - doc.clientHeight;
    if (progressBar) progressBar.style.width = `${max ? (scrolled / max) * 100 : 0}%`;

    if (backToTop) backToTop.classList.toggle("visible", scrolled > 500);

    let current = null;
    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 120 && rect.bottom >= 120) current = section.id;
    });
    navLinks.forEach((a) => a.classList.toggle("active", a.dataset.nav === current));
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" })
    );
  }
}

// ==========================================================================
// Reveal-on-scroll
// ==========================================================================
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.revealDelay || 0;
          entry.target.style.setProperty("--reveal-delay", `${delay}ms`);
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((el) => io.observe(el));
}

// ==========================================================================
// Animated stat counters
// ==========================================================================
function setupCounters() {
  const nums = document.querySelectorAll(".stat__num");
  if (!nums.length) return;

  const animate = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const suffix = el.dataset.suffix || "";
    const duration = 1200;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  nums.forEach((el) => io.observe(el));
}

// ==========================================================================
// Hero canvas — particle network
// ==========================================================================
function setupHeroCanvas() {
  const canvas = document.getElementById("heroCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let width, height, particles;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function getAccent() {
    const styles = getComputedStyle(document.documentElement);
    return styles.getPropertyValue("--particle-rgb").trim() || "232, 163, 61";
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = canvas.width = rect.width;
    height = canvas.height = rect.height;
    const count = Math.min(60, Math.floor((width * height) / 18000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6,
    }));
  }

  function step() {
    const rgb = getAccent();
    ctx.clearRect(0, 0, width, height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, 0.7)`;
      ctx.fill();
    });

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${rgb}, ${0.12 * (1 - dist / 130)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    if (!reducedMotion) requestAnimationFrame(step);
  }

  resize();
  window.addEventListener("resize", resize);
  step();
}

// ==========================================================================
// Terminal hero typewriter
// ==========================================================================
function typeLine(el, text, speed = 45) {
  return new Promise((resolve) => {
    let i = 0;
    const tick = () => {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        i++;
        setTimeout(tick, speed);
      } else {
        resolve();
      }
    };
    tick();
  });
}

async function runTerminalIntro() {
  const typedLine = document.getElementById("typedLine");
  const output = document.getElementById("terminalOutput");
  if (!typedLine || !output) return;

  await typeLine(typedLine, "whoami");

  const facts = [
    ["name", "Nithiya"],
    ["role", "IT student / full-stack developer"],
    ["based_in", "Puducherry, India"],
    ["status", "open to internships"],
  ];

  facts.forEach((fact, idx) => {
    const line = document.createElement("p");
    line.className = "line";
    line.style.animationDelay = `${idx * 0.15}s`;
    line.innerHTML = `<span class="key">${fact[0]}:</span> <span class="val">${fact[1]}</span>`;
    output.appendChild(line);
  });
}

// ==========================================================================
// Skills
// ==========================================================================
async function loadSkills() {
  const grid = document.getElementById("skillsGrid");
  if (!grid) return;

  try {
    const res = await fetch("/api/skills");
    if (!res.ok) throw new Error("Failed to load skills");
    const grouped = await res.json();

    grid.innerHTML = "";
    Object.entries(grouped).forEach(([category, skills]) => {
      const group = document.createElement("div");
      group.className = "skill-group";

      const heading = document.createElement("h3");
      heading.textContent = category;
      group.appendChild(heading);

      skills.forEach((skill) => {
        const pill = document.createElement("div");
        pill.className = "skill-pill";
        pill.innerHTML = `
          <span>${skill.name}</span>
          <span class="skill-bar"><span data-fill="${skill.level * 20}"></span></span>
        `;
        group.appendChild(pill);
      });

      grid.appendChild(group);
    });

    if (!Object.keys(grouped).length) {
      grid.innerHTML = `<p class="muted">No skills yet — run seed_data.py to add some.</p>`;
      return;
    }

    observeSkillGroups();
  } catch (err) {
    grid.innerHTML = `<p class="muted">Couldn't load skills right now.</p>`;
    console.error(err);
  }
}

function observeSkillGroups() {
  const groups = document.querySelectorAll(".skill-group");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          entry.target.querySelectorAll(".skill-bar span").forEach((bar) => {
            bar.style.width = `${bar.dataset.fill}%`;
          });
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  groups.forEach((g) => io.observe(g));
}

// ==========================================================================
// Projects
// ==========================================================================
let allProjects = [];

function projectCardHTML(p) {
  return `
    <article class="project-card" data-slug="${p.slug}" tabindex="0">
      <div class="project-card__head">
        <span class="project-card__title">${p.title}</span>
        <span class="project-card__cat">${p.category}</span>
      </div>
      <p class="project-card__summary">${p.summary}</p>
      <div class="project-card__tech">
        ${p.tech_stack.map((t) => `<span class="tech-tag">${t}</span>`).join("")}
      </div>
      <div class="project-card__links">
        ${p.github_url ? `<a href="${p.github_url}" target="_blank" rel="noopener" onclick="event.stopPropagation()">source →</a>` : ""}
        ${p.live_url ? `<a href="${p.live_url}" target="_blank" rel="noopener" onclick="event.stopPropagation()">live →</a>` : ""}
      </div>
      <span class="project-card__more">view details →</span>
    </article>
  `;
}

function renderProjects(projects) {
  const grid = document.getElementById("projectsGrid");
  if (!projects.length) {
    grid.innerHTML = `<p class="muted">No projects in this category yet.</p>`;
    return;
  }

  grid.innerHTML = projects.map(projectCardHTML).join("");

  grid.querySelectorAll(".project-card").forEach((card, idx) => {
    card.style.animationDelay = `${idx * 60}ms`;
    card.addEventListener("click", () => openProjectModal(card.dataset.slug));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter") openProjectModal(card.dataset.slug);
    });
    setupTilt(card);
  });
}

function setupTilt(card) {
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  if (isTouch) return;

  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-2px)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
}

async function loadProjects() {
  const grid = document.getElementById("projectsGrid");
  if (!grid) return;

  try {
    const res = await fetch("/api/projects");
    if (!res.ok) throw new Error("Failed to load projects");
    allProjects = await res.json();
    renderProjects(allProjects);
  } catch (err) {
    grid.innerHTML = `<p class="muted">Couldn't load projects right now.</p>`;
    console.error(err);
  }
}

function setupFilters() {
  const filters = document.querySelectorAll(".filter");
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.dataset.cat;
      const filtered =
        cat === "all" ? allProjects : allProjects.filter((p) => p.category === cat);
      renderProjects(filtered);
    });
  });
}

// ==========================================================================
// Project modal
// ==========================================================================
function openProjectModal(slug) {
  const project = allProjects.find((p) => p.slug === slug);
  if (!project) return;

  document.getElementById("modalCat").textContent = project.category;
  document.getElementById("modalTitle").textContent = project.title;
  document.getElementById("modalDesc").textContent = project.description;
  document.getElementById("modalTech").innerHTML = project.tech_stack
    .map((t) => `<span class="tech-tag">${t}</span>`)
    .join("");

  const links = [];
  if (project.github_url) links.push(`<a href="${project.github_url}" target="_blank" rel="noopener" class="btn btn--ghost">source →</a>`);
  if (project.live_url) links.push(`<a href="${project.live_url}" target="_blank" rel="noopener" class="btn btn--primary">live demo →</a>`);
  document.getElementById("modalLinks").innerHTML = links.join("");

  const overlay = document.getElementById("modalOverlay");
  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeProjectModal() {
  const overlay = document.getElementById("modalOverlay");
  overlay.classList.remove("open");
  document.body.style.overflow = "";
}

function setupModal() {
  const overlay = document.getElementById("modalOverlay");
  const closeBtn = document.getElementById("modalClose");
  if (!overlay) return;

  closeBtn.addEventListener("click", closeProjectModal);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeProjectModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeProjectModal();
  });
}

// ==========================================================================
// Contact form
// ==========================================================================
function setupContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const status = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitBtn");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    document.querySelectorAll(".field__error").forEach((el) => (el.textContent = ""));
    document.querySelectorAll(".field").forEach((el) => el.classList.remove("shake"));
    status.textContent = "";
    status.className = "form__status";

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      subject: form.subject.value.trim(),
      body: form.body.value.trim(),
    };

    submitBtn.disabled = true;
    submitBtn.querySelector(".btn__label").textContent = "sending…";

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          Object.entries(data.errors).forEach(([field, msg]) => {
            const errEl = document.querySelector(`.field__error[data-for="${field}"]`);
            if (errEl) errEl.textContent = msg;
            const fieldEl = errEl ? errEl.closest(".field") : null;
            if (fieldEl) fieldEl.classList.add("shake");
          });
        }
        status.textContent = "Please fix the fields above.";
        status.classList.add("err");
        return;
      }

      status.textContent = data.message || "Message sent!";
      status.classList.add("ok");
      submitBtn.classList.add("is-success");
      form.reset();
      setTimeout(() => submitBtn.classList.remove("is-success"), 2200);
    } catch (err) {
      status.textContent = "Something went wrong. Try again in a moment.";
      status.classList.add("err");
      console.error(err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.querySelector(".btn__label").textContent = "send message";
    }
  });
}

// ==========================================================================
// Init
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  setupTheme();
  setupMobileNav();
  setupScrollUI();
  setupReveal();
  setupCounters();
  setupHeroCanvas();
  runTerminalIntro();
  loadSkills();
  loadProjects().then(setupFilters);
  setupModal();
  setupContactForm();
});
