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

  // Gaming-only showcase grid (loaded from ./data/releases.json)
  const grid = document.getElementById("game-grid");
  if (!grid) return;

  const modal = document.getElementById("game-modal");
  const modalImage = document.getElementById("modal-image");
  const modalTitle = document.getElementById("modal-title");
  const modalSubtitle = document.getElementById("modal-subtitle");
  const modalDesc = document.getElementById("modal-desc");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalTags = document.getElementById("modal-tags");
  const modalActions = document.getElementById("modal-actions");
  const modalClose = document.getElementById("modal-close");

  let games = [];

  function renderGames() {
    grid.innerHTML = games
      .map((game) => {
        const isSoon = game.status.toLowerCase().includes("coming");
        return `
      <button class="game-card" type="button" data-id="${game.id}">
        <div class="game-card-media">
          <img src="${game.image}" alt="${game.name} key art" loading="lazy" />
          <span class="game-badge ${isSoon ? "is-soon" : ""}">${game.status}</span>
        </div>
        <div class="game-kicker">${game.genre}</div>
        <h3>${game.name}</h3>
        <p>${game.summary}</p>
      </button>
    `;
      })
      .join("");

    grid.querySelectorAll(".game-card").forEach((card) => {
      card.addEventListener("click", () => {
        const game = games.find((g) => g.id === card.dataset.id);
        if (game) openModal(game);
      });
    });
  }

  function openModal(game) {
    if (!modal) return;
    modalImage.src = game.gallery || game.image;
    modalImage.alt = `${game.name} artwork`;
    modalTitle.textContent = game.name;
    modalSubtitle.textContent = `${game.status} · ${game.platform}`;
    modalDesc.textContent = game.summary;
    modalHighlights.innerHTML = game.highlights.map((h) => `<li>${h}</li>`).join("");
    modalTags.innerHTML = game.tags.map((t) => `<span class="tag">${t}</span>`).join("");
    modalActions.innerHTML =
      game.links && game.links.length > 0
        ? game.links
            .map(
              (l) =>
                `<a class="pill-btn ${l.primary ? "pill-green" : "pill-outline-white"}" href="${l.url}" target="_blank" rel="noopener">${l.label} &#8599;</a>`
            )
            .join("")
        : `<span class="tag">In Development &middot; Coming Soon</span>`;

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
    if (e.key === "Escape") closeModal();
  });

  fetch("./data/releases.json")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      games = Array.isArray(data) ? data : [];
      renderGames();
    })
    .catch(() => {
      grid.innerHTML = `<p style="color: var(--ink-muted);">Unable to load games list right now.</p>`;
    });
})();
