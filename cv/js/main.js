/**
 * Shaik Mohammed Sameer Portfolio — Interactive Behaviors & Animations
 */

document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initConstellationCanvas();
  initScrollSpyAndReveals();
  initProjectInteractions();
  initBlogModal();
  initContactForm();
});

/* ==========================================================================
   1. Light / Dark Theme Toggle
   ========================================================================== */
function initThemeToggle() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("portfolio-theme");

  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  toggleBtn?.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("portfolio-theme", next);
  });
}

/* ==========================================================================
   2. Hero Constellation Particle Canvas
   ========================================================================== */
function initConstellationCanvas() {
  const canvas = document.getElementById("constellation-canvas");
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  let animationFrameId = null;

  function getParticleRgb() {
    return getComputedStyle(document.documentElement)
      .getPropertyValue("--particle-color")
      .trim() || "255, 255, 255";
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(68, Math.max(24, Math.floor((width * height) / 18000)));
    particles = Array.from({ length: targetCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.random() * 1.8 + 1.1,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const rgb = getParticleRgb();
    const maxDist = 135;

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      if (!prefersReducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, 0.55)`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j += 1) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);

        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.28;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    if (!prefersReducedMotion) {
      animationFrameId = requestAnimationFrame(draw);
    }
  }

  resize();
  draw();

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      resize();
      draw();
    }, 150);
  });
}

/* ==========================================================================
   3. Smooth Scroll Active Navigation & Scroll Reveal
   ========================================================================== */
function initScrollSpyAndReveals() {
  const sections = document.querySelectorAll("header[id], section[id]");
  const navLinks = document.querySelectorAll(".side-nav .nav-btn");

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const activeId = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.dataset.section === activeId);
          });
        }
      });
    },
    { rootMargin: "-40% 0px -45% 0px" }
  );

  sections.forEach((section) => sectionObserver.observe(section));

  const revealItems = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  revealItems.forEach((el) => revealObserver.observe(el));
}

/* ==========================================================================
   4. Project Filters & Touch Flip Support
   ========================================================================== */
function initProjectInteractions() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".flip-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      cards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const matches = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !matches);
        card.classList.remove("is-flipped");
      });
    });
  });

  // Allow touch/click flipping without hijacking clicks on GitHub/Demo links
  cards.forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      card.classList.toggle("is-flipped");
    });

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        if (event.target.closest("a")) return;
        event.preventDefault();
        card.classList.toggle("is-flipped");
      }
    });
  });
}

/* ==========================================================================
   6. Blog Article Reader Modal
   ========================================================================== */
const BLOG_POSTS = [
  {
    meta: "Architecture • 5 min read",
    title: "Building a Full-Stack Web App: Frontend + Cloud Backend",
    paragraphs: [
      "Modern full-stack cloud applications benefit greatly from decoupling static edge assets from elastic backend compute. Hosting your compiled frontend on Amazon S3 behind CloudFront delivers sub-50ms global latency while keeping infrastructure maintenance near zero.",
      "For the API tier, pairing API Gateway with AWS Lambda and DynamoDB lets your backend scale automatically from zero to thousands of concurrent requests. Using Infrastructure as Code (Terraform) ensures every route, IAM permission, and table index is reproducible across dev and production."
    ],
  },
  {
    meta: "Cloud Trends • 4 min read",
    title: "Staying Updated with the Latest Cloud & DevOps Trends",
    paragraphs: [
      "The cloud-native ecosystem evolves quickly, so filtering signal from noise is essential. Follow the CNCF Cloud Native Landscape updates, AWS What's New release notes, and weekly engineering digests to track patterns like eBPF observability, OpenTelemetry, and FinOps automation.",
      "The best way to internalize new tools is a weekly 60-minute sandbox habit: spin up a disposable environment with Terraform, test one new feature, document your findings, and tear the stack down cleanly."
    ],
  },
  {
    meta: "Security • 6 min read",
    title: "Best Practices for Securing Your Cloud Infrastructure",
    paragraphs: [
      "Cloud security starts with identity. Enforce least-privilege IAM policies, replace static access keys with short-lived OIDC tokens, and enable MFA across all root and administrative accounts.",
      "At the network and data layers, keep workloads inside private subnets, route AWS service traffic over VPC Endpoints, encrypt S3 buckets and EBS volumes with KMS, and automate compliance checks in CI using tools like Checkov and tfsec."
    ],
  },
  {
    meta: "AWS Basics • 7 min read",
    title: "Getting Started with AWS: A Beginner's Guide",
    paragraphs: [
      "If you are starting your AWS journey, focus on four foundational building blocks before diving into specialized services: IAM for identity and access, VPC for networking, S3 for durable object storage, and EC2 or Lambda for compute.",
      "Always configure billing alarms in CloudWatch on day one, tag every resource by environment and owner, and practice building the same three-tier architecture both in the Console and in Terraform."
    ],
  },
  {
    meta: "CI/CD • 5 min read",
    title: "CI/CD with GitHub Actions & AWS: Automate Your Deployments",
    paragraphs: [
      "Hardcoding IAM user credentials inside repository secrets creates unnecessary risk. By configuring an AWS IAM OIDC Identity Provider for GitHub Actions, your workflows request short-lived STS tokens scoped strictly to a specific branch or environment.",
      "Combine OIDC authentication with automated linting, unit tests, Terraform plan previews on pull requests, and environment approval gates for production releases."
    ],
  },
  {
    meta: "Containers • 5 min read",
    title: "Docker vs Kubernetes: What's the Difference?",
    paragraphs: [
      "Docker packages an application and its runtime dependencies into a portable container image and runs containers on a single host. Kubernetes orchestrates hundreds or thousands of containers across a cluster of machines.",
      "If you are running a small stateless API or side project, managed single-container services or ECS Fargate keep operations simple. Choose Kubernetes when you need multi-service scheduling, custom autoscaling, self-healing rollouts, and portable cloud-agnostic abstractions."
    ],
  },
];

function initBlogModal() {
  const modal = document.getElementById("blog-modal");
  const modalMeta = document.getElementById("modal-meta");
  const modalTitle = document.getElementById("modal-title");
  const modalContent = document.getElementById("modal-content");
  const readButtons = document.querySelectorAll(".blog-read-btn");
  const closeTriggers = document.querySelectorAll("[data-close-modal]");

  if (!modal || !modalMeta || !modalTitle || !modalContent) return;

  let lastFocusedElement = null;

  function openModal(index) {
    const post = BLOG_POSTS[index];
    if (!post) return;

    lastFocusedElement = document.activeElement;
    modalMeta.textContent = post.meta;
    modalTitle.textContent = post.title;
    modalContent.innerHTML = post.paragraphs.map((text) => `<p>${text}</p>`).join("");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modal.querySelector(".modal-close")?.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    lastFocusedElement?.focus();
  }

  readButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal(Number(btn.dataset.blogIndex));
    });
  });

  closeTriggers.forEach((trigger) => {
    trigger.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });
}

/* ==========================================================================
   7. Contact Form Validation & Submission Feedback
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const subject = form.elements.subject.value.trim();
    const message = form.elements.message.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    statusEl.className = "form-status";

    if (!name || !email || !subject || !message) {
      statusEl.textContent = "Please fill in all fields before sending.";
      statusEl.classList.add("is-error");
      return;
    }

    if (!emailPattern.test(email)) {
      statusEl.textContent = "Please enter a valid email address.";
      statusEl.classList.add("is-error");
      return;
    }

    statusEl.textContent = `Thanks, ${name}! Your message has been received.`;
    statusEl.classList.add("is-success");
    form.reset();
  });
}
