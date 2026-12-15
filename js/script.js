/* =========================================================
   JSON-Driven Portfolio — script.js
   Flow: fetch portfolio.json -> check response -> parse JSON
         -> render every section -> start interactive features
   ========================================================= */

const DATA_URL = "data/portfolio.json"; // relative path: works on GitHub Pages

// Keeps the loaded projects so the filter and search can use them
let allProjects = [];
let activeCategory = "All";

/* ---------------------------------------------------------
   Helper: create an element with a class and text.
   textContent is used (not innerHTML) so JSON text is safe.
   --------------------------------------------------------- */
function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined && text !== null) el.textContent = text;
  return el;
}

/* =========================================================
   1. LOAD DATA (fetch + response check + parse + error handling)
   ========================================================= */
async function loadPortfolio() {
  showLoading();

  try {
    const response = await fetch(DATA_URL);

    // Check that the server answered successfully before parsing
    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status}.`);
    }

    const data = await response.json(); // parse the JSON text into an object
    renderPortfolio(data);
    showContent();
  } catch (error) {
    // Opened straight from disk (file://): browsers block fetch() there,
    // so use the copy of the data loaded by data/portfolio-data.js
    if (window.location.protocol === "file:" && window.PORTFOLIO_DATA) {
      renderPortfolio(window.PORTFOLIO_DATA);
      showContent();
      return;
    }

    console.warn("Portfolio failed to load:", error.message);
    showError(
      "Sorry, the portfolio content couldn't be loaded. " +
      "Check your internet connection and try again."
    );
  }
}

function showLoading() {
  document.getElementById("loading").hidden = false;
  document.getElementById("error").hidden = true;
  document.getElementById("content").hidden = true;
}

function showContent() {
  document.getElementById("loading").hidden = true;
  document.getElementById("content").hidden = false;
}

function showError(message) {
  document.getElementById("loading").hidden = true;
  document.getElementById("error-message").textContent = message;
  document.getElementById("error").hidden = false;
}

/* =========================================================
   2. RENDER (one small function per section)
   ========================================================= */
function renderPortfolio(data) {
  renderHero(data.personalInfo, data.site);
  renderAbout(data.personalInfo);
  renderSkills(data.skills);
  allProjects = data.projects;
  renderProjectFilters(data.projects);
  renderProjects();
  renderExperience(data.experience || []);
  renderEducation(data.education);
  renderCertifications(data.certifications || []);
  renderContact(data.socialLinks);
  renderFooter(data.site);
}

function renderHero(info, site) {
  document.title = `${info.fullName} | Portfolio`;
  document.getElementById("brand").textContent = site.initials;
  document.getElementById("hero-name").textContent = info.fullName;
  document.getElementById("hero-title").textContent = info.title;
  document.getElementById("hero-tagline").textContent = info.tagline;

  const cta = document.getElementById("hero-cta");
  cta.textContent = info.cta.label;
  cta.href = info.cta.href;

  const img = document.getElementById("hero-image");
  img.src = info.profileImage;
  img.alt = info.profileImageAlt;
}

function renderAbout(info) {
  const aboutText = document.getElementById("about-text");
  aboutText.replaceChildren(); // clear old content
  info.about.forEach((paragraph) => {
    aboutText.appendChild(createEl("p", "", paragraph));
  });

  const interests = document.getElementById("about-interests");
  interests.replaceChildren();
  info.interests.forEach((interest) => {
    const li = createEl("li");
    li.appendChild(createEl("span", "tag", interest));
    interests.appendChild(li);
  });

  document.getElementById("about-goals").textContent = info.goals;
}

function renderSkills(skills) {
  const list = document.getElementById("skills-list");
  list.replaceChildren();

  skills.forEach((group) => {
    const card = createEl("article", "card");
    card.appendChild(createEl("h3", "", group.category));

    const ul = createEl("ul");
    group.items.forEach((item) => ul.appendChild(createEl("li", "", item)));

    card.appendChild(ul);
    list.appendChild(card);
  });
}

/* Builds one project card from one project object */
function createProjectCard(project) {
  const card = createEl("article", "card project-card");

  const img = createEl("img");
  img.src = project.image;
  img.alt = project.imageAlt || `Screenshot of ${project.title}`;
  img.loading = "lazy";
  img.width = 640;
  img.height = 360;
  card.appendChild(img);

  const body = createEl("div", "project-body");
  if (project.category) {
    body.appendChild(createEl("span", "project-category", project.category));
  }
  body.appendChild(createEl("h3", "", project.title));
  body.appendChild(createEl("p", "", project.description));

  const tags = createEl("ul", "tag-list");
  tags.setAttribute("aria-label", "Technologies used");
  project.technologies.forEach((tech) => {
    const li = createEl("li");
    li.appendChild(createEl("span", "tag", tech));
    tags.appendChild(li);
  });
  body.appendChild(tags);

  const link = createEl("a", "btn btn-secondary", "View project");
  link.href = project.link;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", `View project: ${project.title} (opens in a new tab)`);
  body.appendChild(link);

  card.appendChild(body);
  return card;
}

/* Draws the project cards that match the current filter + search */
function renderProjects() {
  const list = document.getElementById("projects-list");
  const query = document.getElementById("project-search").value.trim().toLowerCase();

  const visible = allProjects.filter((project) => {
    const matchesCategory = activeCategory === "All" || project.category === activeCategory;
    const searchText = [project.title, project.description, ...project.technologies]
      .join(" ")
      .toLowerCase();
    return matchesCategory && searchText.includes(query);
  });

  list.replaceChildren(...visible.map(createProjectCard));
  document.getElementById("projects-empty").hidden = visible.length > 0;
}

/* Filter buttons are made from the categories found in the JSON,
   so a new category in portfolio.json gets its own button automatically */
function renderProjectFilters(projects) {
  const group = document.getElementById("project-filters");
  group.replaceChildren();

  const categories = ["All", ...new Set(projects.map((p) => p.category).filter(Boolean))];

  categories.forEach((category) => {
    const btn = createEl("button", "filter-btn", category);
    btn.type = "button";
    btn.setAttribute("aria-pressed", String(category === activeCategory));
    btn.addEventListener("click", () => {
      activeCategory = category;
      group.querySelectorAll(".filter-btn").forEach((b) => {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      renderProjects();
    });
    group.appendChild(btn);
  });
}

function renderExperience(experience) {
  const list = document.getElementById("experience-list");
  list.replaceChildren();

  experience.forEach((job) => {
    const li = createEl("li");
    li.appendChild(createEl("h4", "", job.role));
    li.appendChild(createEl("p", "meta", `${job.organization} · ${job.period}`));
    if (job.location) li.appendChild(createEl("p", "meta", job.location));
    list.appendChild(li);
  });
}

function renderEducation(education) {
  const list = document.getElementById("education-list");
  list.replaceChildren();

  education.forEach((record) => {
    const li = createEl("li");
    li.appendChild(createEl("h4", "", record.program));
    li.appendChild(createEl("p", "meta", `${record.institution} · ${record.years}`));
    li.appendChild(createEl("p", "", record.description));
    list.appendChild(li);
  });
}

function renderCertifications(certifications) {
  const list = document.getElementById("certifications-list");
  list.replaceChildren();

  certifications.forEach((cert) => {
    const li = createEl("li");
    li.appendChild(createEl("h4", "", cert.title));
    let meta = `${cert.issuer} · Issued ${cert.issued}`;
    if (cert.credentialId) meta += ` · ID ${cert.credentialId}`;
    li.appendChild(createEl("p", "", meta));
    list.appendChild(li);
  });
}

function renderContact(links) {
  const list = document.getElementById("contact-list");
  list.replaceChildren();

  links.forEach((item) => {
    const li = createEl("li");
    const a = createEl("a");
    a.href = item.url;
    if (!item.url.startsWith("mailto:")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }

    // Simple text badge (first letters of the platform) instead of an icon library
    a.appendChild(createEl("span", "contact-icon", item.platform.slice(0, 2)));

    const textWrap = createEl("span");
    textWrap.appendChild(createEl("span", "contact-platform", item.platform));
    textWrap.appendChild(document.createTextNode(item.label));
    a.appendChild(textWrap);

    li.appendChild(a);
    list.appendChild(li);
  });
}

function renderFooter(site) {
  document.getElementById("footer-text").textContent =
    `© ${site.copyrightYear} ${site.ownerName}. All rights reserved.`;
}

/* =========================================================
   3. INTERACTIVE FEATURES (the 5 extra JavaScript features)
   ========================================================= */

/* Feature 1: Mobile menu (hamburger) */
function setupMobileMenu() {
  const toggle = document.getElementById("menu-toggle");
  const links = document.getElementById("nav-links");

  function setOpen(open) {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  toggle.addEventListener("click", () => {
    setOpen(!links.classList.contains("open"));
  });

  // Close the menu after choosing a link, or when Escape is pressed
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}

/* Feature 2: Dark / light mode, remembered with localStorage */
function setupThemeToggle() {
  const button = document.getElementById("theme-toggle");
  const icon = button.querySelector(".icon");

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    icon.textContent = isDark ? "☀" : "☾"; // sun or moon
    button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }

  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (e) {
    saved = null; // storage may be blocked; fall back to system setting
  }
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));

  button.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {
      /* ignore: theme still changes for this visit */
    }
  });
}

/* Feature 3: Project search (filter buttons are built in renderProjectFilters) */
function setupProjectSearch() {
  document.getElementById("project-search").addEventListener("input", renderProjects);
}

/* Feature 4: Active navigation link while scrolling */
function setupActiveNav() {
  const navLinks = document.querySelectorAll(".nav-links a");
  const sections = document.querySelectorAll("main section[id]");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            const isMatch = link.getAttribute("href") === `#${entry.target.id}`;
            link.classList.toggle("active", isMatch);
            if (isMatch) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          });
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

/* Feature 5: Back-to-top button */
function setupBackToTop() {
  const button = document.getElementById("back-to-top");

  window.addEventListener("scroll", () => {
    button.hidden = window.scrollY < 500;
  });

  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.getElementById("brand").focus();
  });
}

/* =========================================================
   4. START
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  setupThemeToggle();
  setupMobileMenu();
  setupProjectSearch();
  setupBackToTop();
  document.getElementById("retry-btn").addEventListener("click", loadPortfolio);

  // Active nav needs the sections to be visible, so it starts after loading
  loadPortfolio().then(setupActiveNav);
});
