(() => {
  // Mobile nav (shared across all pages)
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 1-click copy buttons (Brand Kit page)
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        const target = btn.querySelector(".swatch-hex") || btn;
        const original = target.textContent;
        target.textContent = "Copied!";
        setTimeout(() => {
          target.textContent = original;
        }, 1100);
      } catch {
        // Clipboard unavailable
      }
    });
  });

  // Brand motion preview controls (Brand Kit page)
  const motionMark = document.getElementById("motion-mark");
  const motionStage = document.getElementById("motion-stage");
  const motionButtons = document.querySelectorAll(".motion-btn[data-anim]");
  motionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      motionButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (motionMark) {
        motionMark.className = btn.dataset.anim || "";
      }
    });
  });

  const stageBgToggle = document.getElementById("stage-bg-toggle");
  stageBgToggle?.addEventListener("click", () => {
    if (!motionStage) return;
    const isLight = motionStage.classList.toggle("light-stage");
    stageBgToggle.textContent = isLight ? "Dark BG" : "Light BG";
  });

  // Homepage release catalog (loaded from ./data/releases.json)
  const grid = document.getElementById("release-grid");
  if (!grid) return;

  const filterButtons = document.querySelectorAll(".filter-btn");
  const searchInput = document.getElementById("release-search");
  const modal = document.getElementById("project-modal");
  const modalIcon = document.getElementById("modal-icon");
  const modalTitle = document.getElementById("modal-title");
  const modalSubtitle = document.getElementById("modal-subtitle");
  const modalDesc = document.getElementById("modal-desc");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalTags = document.getElementById("modal-tags");
  const modalActions = document.getElementById("modal-actions");
  const modalClose = document.getElementById("modal-close");

  let releases = [];
  let activeCategory = "all";
  let searchQuery = "";

  function renderCards() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = releases.filter((item) => {
      const catOk = activeCategory === "all" || item.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      const haystack = `${item.name} ${item.summary} ${item.tags.join(" ")} ${item.platform} ${item.status}`.toLowerCase();
      return haystack.includes(q);
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">No releases matched &ldquo;${q.replace(/</g, "&lt;")}&rdquo;. Try another keyword or switch back to <strong>All</strong>.</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((item) => {
        const isSoon = item.status.toLowerCase().includes("coming");
        return `
      <button class="release-card" type="button" data-id="${item.id}">
        <div>
          <div class="card-top">
            <div class="card-icon ${item.accent || ""}">${item.code}</div>
            <span class="card-status ${isSoon ? "coming-soon" : ""}">${item.status}</span>
          </div>
          <h3>${item.name}</h3>
          <p>${item.summary}</p>
        </div>
        <div class="tag-row">
          ${item.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
        </div>
      </button>
    `;
      })
      .join("");

    grid.querySelectorAll(".release-card").forEach((card) => {
      card.addEventListener("click", () => {
        const project = releases.find((r) => r.id === card.dataset.id);
        if (project) openModal(project);
      });
    });
  }

  function openModal(project) {
    if (!modal) return;
    modalIcon.className = `card-icon ${project.accent || ""}`;
    modalIcon.textContent = project.code;
    modalTitle.textContent = project.name;
    modalSubtitle.textContent = `${project.status} · ${project.platform}`;
    modalDesc.textContent = project.summary;
    modalHighlights.innerHTML = project.highlights.map((h) => `<li>${h}</li>`).join("");
    modalTags.innerHTML = project.tags.map((t) => `<span class="tag">${t}</span>`).join("");
    modalActions.innerHTML =
      project.links && project.links.length > 0
        ? project.links
            .map(
              (l) =>
                `<a class="btn ${l.primary ? "btn-primary" : "btn-secondary"}" href="${l.url}" target="_blank" rel="noopener">${l.label} &#8599;</a>`
            )
            .join("")
        : `<span class="tag">Coming Soon</span>`;

    modal.classList.add("open");
    document.body.classList.add("modal-open");
    modalClose.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    document.body.classList.remove("modal-open");
  }

  if (modalClose && modal) {
    modalClose.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
    } else if (
      e.key === "/" &&
      document.activeElement !== searchInput &&
      !modal?.classList.contains("open")
    ) {
      e.preventDefault();
      searchInput?.focus();
    }
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.filter || "all";
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderCards();
    });
  });

  searchInput?.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderCards();
  });

  fetch("./data/releases.json")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      releases = Array.isArray(data) ? data : [];
      renderCards();
    })
    .catch(() => {
      grid.innerHTML = `<div class="empty-state">Could not load releases catalog. View all projects on <a href="https://github.com/Loggableim" style="color: var(--brand-ice);">GitHub</a>.</div>`;
    });
})();
