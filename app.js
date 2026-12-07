(() => {
  const STORE_ICONS = {
    steam: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.98 2a10 10 0 0 0-9.8 8.07l5.33 2.2a2.88 2.88 0 0 1 1.63-.5l2.38-3.44v-.05a3.77 3.77 0 1 1 3.77 3.77h-.09l-3.39 2.42c0 .05.01.1.01.15a2.89 2.89 0 0 1-5.73.54L2.3 13.6A10 10 0 1 0 11.98 2Zm-3.6 13.73-1.22-.5a2.18 2.18 0 0 0 4.02.27 2.17 2.17 0 0 0-1.15-2.86 2.15 2.15 0 0 0-1.1-.15l1.26.52a1.6 1.6 0 1 1-1.23 2.96l-.58-.24Zm9.42-7.45a2.52 2.52 0 1 0-5.04 0 2.52 2.52 0 0 0 5.04 0Zm-4.41 0a1.89 1.89 0 1 1 3.78 0 1.89 1.89 0 0 1-3.78 0Z"/></svg>`,
    microsoft: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 2h9.5v9.5H2V2Zm10.5 0H22v9.5h-9.5V2ZM2 12.5h9.5V22H2v-9.5Zm10.5 0H22V22h-9.5v-9.5Z"/></svg>`,
    "google-play": `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.6 2.4c-.3.3-.5.8-.5 1.4v16.4c0 .6.2 1.1.5 1.4l.1.1 9.2-9.2v-.2L3.7 2.3l-.1.1Zm12.4 12.7-3.1-3.1v-.2l3.1-3.1.1.1 3.6 2.1c1 .6 1 1.5 0 2.1l-3.6 2.1-.1 0Zm-3.2-3.2L4.2 20.5c.4.4 1.1.4 1.9 0l9.8-5.6-3.1-3ZM15.9 9.1 6.1 3.5c-.8-.5-1.5-.4-1.9 0l8.6 8.6 3.1-3Z"/></svg>`,
    apple: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.36 12.56c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.63-1.7-3.19-1.72-1.35-.14-2.66.8-3.35.8-.7 0-1.76-.78-2.9-.76-1.48.02-2.86.87-3.62 2.2-1.56 2.7-.4 6.7 1.1 8.88.74 1.07 1.62 2.27 2.78 2.23 1.12-.04 1.55-.72 2.91-.72 1.35 0 1.74.72 2.92.7 1.21-.02 1.98-1.09 2.71-2.16.86-1.26 1.21-2.48 1.23-2.54-.03-.01-2.45-.94-2.47-3.5Zm-2.2-6.52c.61-.74 1.02-1.77.91-2.8-.88.04-1.95.59-2.58 1.33-.56.65-1.06 1.7-.92 2.7.99.08 1.98-.5 2.59-1.23Z"/></svg>`,
  };

  function renderStoreBadge(entry) {
    const icon = STORE_ICONS[entry.store] || STORE_ICONS.steam;
    const inner = `${icon}<span class="store-badge-text"><span class="store-badge-sub">${entry.sub}</span><span class="store-badge-name">${entry.label}</span></span>`;
    if (entry.url) {
      return `<a class="store-badge" href="${entry.url}" target="_blank" rel="noopener">${inner}</a>`;
    }
    return `<span class="store-badge is-soon">${inner}</span>`;
  }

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
      if (motionMark) motionMark.className = btn.dataset.anim || "";
    });
  });

  const stageBgToggle = document.getElementById("stage-bg-toggle");
  stageBgToggle?.addEventListener("click", () => {
    if (!motionStage) return;
    const isLight = motionStage.classList.toggle("light-stage");
    stageBgToggle.textContent = isLight ? "Dark BG" : "Light BG";
  });

  // Scroll Reveal Observer
  const revealObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12 }
        )
      : null;

  function observeReveals(root = document) {
    root.querySelectorAll(".reveal").forEach((el) => {
      if (revealObserver) {
        revealObserver.observe(el);
      } else {
        el.classList.add("is-visible");
      }
    });
  }

  observeReveals();

  // Footer store showcase strip
  const footerStores = document.getElementById("footer-stores");
  if (footerStores) {
    footerStores.innerHTML = [
      { store: "steam", label: "Steam", sub: "PC · Upcoming", url: null },
      { store: "microsoft", label: "Microsoft Store", sub: "Windows", url: "https://parcelblast.com/en/" },
      { store: "google-play", label: "Google Play", sub: "Android", url: "https://parcelblast.com/en/" },
      { store: "apple", label: "App Store", sub: "iOS · Upcoming", url: null },
    ]
      .map(renderStoreBadge)
      .join("");
  }

  // Stop here on subpages without homepage hero switcher
  const heroEl = document.getElementById("hero-switcher");
  if (!heroEl) return;

  const bgStack = document.getElementById("switcher-bg-stack");
  const copyEl = document.getElementById("switcher-copy");
  const dockEl = document.getElementById("switcher-dock");
  const prevBtn = document.getElementById("hero-prev");
  const nextBtn = document.getElementById("hero-next");

  const gamesPrimaryGrid = document.getElementById("games-primary-grid");
  const gamesTeaserSlot = document.getElementById("games-teaser-slot");
  const newsGrid = document.getElementById("news-grid");

  // Modals & Lightbox elements
  const gameModal = document.getElementById("game-modal");
  const modalBanner = document.getElementById("modal-banner");
  const modalImg = document.getElementById("modal-image");
  const modalCaption = document.getElementById("modal-caption");
  const modalThumbs = document.getElementById("modal-thumbs");
  const modalTitle = document.getElementById("modal-title");
  const modalSubtitle = document.getElementById("modal-subtitle");
  const modalDesc = document.getElementById("modal-desc");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalStores = document.getElementById("modal-stores");
  const modalActions = document.getElementById("modal-actions");
  const modalClose = document.getElementById("modal-close");

  const newsModal = document.getElementById("news-modal");
  const newsModalImg = document.getElementById("news-modal-image");
  const newsModalMeta = document.getElementById("news-modal-meta");
  const newsModalTitle = document.getElementById("news-modal-title");
  const newsModalContent = document.getElementById("news-modal-content");
  const newsModalActions = document.getElementById("news-modal-actions");
  const newsModalClose = document.getElementById("news-modal-close");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxClose = document.getElementById("lightbox-close");

  let games = [];
  let news = [];
  let activeSlide = 0;
  let slideTimer = null;
  let activeGameShots = [];
  let activeShotIndex = 0;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function statusClass(type) {
    if (type === "soon") return "is-soon";
    if (type === "secret") return "is-secret";
    return "is-live";
  }

  function buildHero() {
    bgStack.innerHTML = games
      .map(
        (g, idx) => `
      <div class="switcher-slide-bg ${idx === 0 ? "is-active" : ""}" data-slide="${idx}">
        <img src="${g.heroImage}" alt="" />
      </div>
    `
      )
      .join("");

    dockEl.innerHTML = games
      .map(
        (g, idx) => `
      <button class="dock-item ${idx === 0 ? "is-active" : ""}" type="button" role="tab" aria-selected="${idx === 0}" data-slide="${idx}">
        <img class="dock-thumb" src="${g.cardImage}" alt="" />
        <div class="dock-info">
          <strong>${g.name}</strong>
          <span>${g.status}</span>
        </div>
        <span class="dock-progress" aria-hidden="true"></span>
      </button>
    `
      )
      .join("");

    dockEl.querySelectorAll(".dock-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        setSlide(Number(btn.dataset.slide));
      });
    });

    setSlide(0);
    startAutoSlide();
  }

  function setSlide(index) {
    if (!games.length) return;
    activeSlide = (index + games.length) % games.length;
    const game = games[activeSlide];

    bgStack.querySelectorAll(".switcher-slide-bg").forEach((el, i) => {
      el.classList.toggle("is-active", i === activeSlide);
    });

    dockEl.querySelectorAll(".dock-item").forEach((el, i) => {
      const active = i === activeSlide;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-selected", String(active));
      // Restart progress animation cleanly
      const prog = el.querySelector(".dock-progress");
      if (prog && active) {
        prog.style.animation = "none";
        void prog.offsetWidth;
        prog.style.animation = "";
      }
    });

    const titleMarkup = game.logo
      ? `<img class="switcher-game-logo" src="${game.logo}" alt="${game.name}" />`
      : `<h1 class="switcher-title">${game.name}</h1>`;

    const primaryBtn = game.primaryCta
      ? `<a class="pill-btn pill-white" href="${game.primaryCta.url}" ${
          game.primaryCta.url.startsWith("http") ? 'target="_blank" rel="noopener"' : ""
        }>${game.primaryCta.label}</a>`
      : "";

    const detailsBtn = `<button class="pill-btn pill-outline-white" type="button" id="hero-open-details">Screenshots &amp; Info</button>`;

    copyEl.innerHTML = `
      <div class="switcher-meta-row">
        <span class="status-chip ${statusClass(game.statusType)}">${game.status}</span>
        <span class="genre-label">${game.genre}</span>
      </div>
      <div class="switcher-title-slot">${titleMarkup}</div>
      <p class="switcher-tagline">${game.tagline}</p>
      <div class="switcher-actions">
        ${primaryBtn}
        ${detailsBtn}
      </div>
      <div class="store-row">
        ${(game.stores || []).map(renderStoreBadge).join("")}
      </div>
    `;

    document.getElementById("hero-open-details")?.addEventListener("click", () => {
      openGameModal(game);
    });

    restartAutoSlide();
  }

  function startAutoSlide() {
    if (prefersReducedMotion || games.length < 2) return;
    clearInterval(slideTimer);
    slideTimer = setInterval(() => {
      if (!heroEl.classList.contains("is-paused") && !document.body.classList.contains("modal-open")) {
        setSlide(activeSlide + 1);
      }
    }, 7500);
  }

  function restartAutoSlide() {
    if (!prefersReducedMotion) startAutoSlide();
  }

  heroEl.addEventListener("mouseenter", () => heroEl.classList.add("is-paused"));
  heroEl.addEventListener("mouseleave", () => heroEl.classList.remove("is-paused"));
  prevBtn?.addEventListener("click", () => setSlide(activeSlide - 1));
  nextBtn?.addEventListener("click", () => setSlide(activeSlide + 1));

  // Render Our Games Showcase (2 main cards + 1 wide mystery teaser)
  function renderGamesShowcase() {
    const primary = games.filter((g) => g.statusType !== "secret");
    const secrets = games.filter((g) => g.statusType === "secret");

    if (gamesPrimaryGrid) {
      gamesPrimaryGrid.classList.toggle("cols-3", primary.length === 3);
      gamesPrimaryGrid.innerHTML = primary
        .map((g) => {
          const shotCount = (g.screenshots || []).length;
          return `
        <button class="game-card reveal" type="button" data-id="${g.id}">
          <div class="game-card-media">
            <img src="${g.cardImage}" alt="${g.name} key art" loading="lazy" />
            <div class="game-badges-overlay">
              <span class="media-pill ${statusClass(g.statusType)}">${g.status}</span>
              ${shotCount > 1 ? `<span class="media-pill">${shotCount} Screens</span>` : ""}
            </div>
          </div>
          <div class="game-card-body">
            <div class="game-kicker">${g.genre}</div>
            <h3>${g.name}</h3>
            <p>${g.summary}</p>
            <div class="game-card-foot">
              <span>${g.platform}</span>
              <span class="open-hint">View Gallery &#8594;</span>
            </div>
          </div>
        </button>
      `;
        })
        .join("");

      gamesPrimaryGrid.querySelectorAll(".game-card").forEach((card) => {
        card.addEventListener("click", () => {
          const game = games.find((g) => g.id === card.dataset.id);
          if (game) openGameModal(game);
        });
      });
      observeReveals(gamesPrimaryGrid);
    }

    if (gamesTeaserSlot && secrets.length) {
      gamesTeaserSlot.innerHTML = secrets
        .map(
          (g) => `
        <button class="teaser-wide-card reveal" type="button" data-id="${g.id}">
          <div class="teaser-wide-media">
            <img src="${g.heroImage}" alt="${g.name} teaser art" loading="lazy" />
          </div>
          <div class="teaser-wide-body">
            <div class="kicker">Next in the Forge &middot; ${g.status}</div>
            <h3>${g.name}</h3>
            <p>${g.summary}</p>
            <span class="teaser-cta-text">Inspect Concept &amp; Playtests &#8594;</span>
          </div>
        </button>
      `
        )
        .join("");

      gamesTeaserSlot.querySelectorAll(".teaser-wide-card").forEach((card) => {
        card.addEventListener("click", () => {
          const game = games.find((g) => g.id === card.dataset.id);
          if (game) openGameModal(game);
        });
      });
      observeReveals(gamesTeaserSlot);
    }
  }

  // Render Supercell Editorial News Grid
  function renderNews() {
    if (!newsGrid) return;
    newsGrid.innerHTML = news
      .map(
        (item) => `
      <button class="news-card reveal" type="button" data-news-id="${item.id}">
        <div class="news-media">
          <img src="${item.image}" alt="${item.title}" loading="lazy" />
        </div>
        <div class="news-meta">
          <span class="news-cat">${item.category}</span>
          <span class="news-date">${item.date}</span>
        </div>
        <h3>${item.title}</h3>
        <p>${item.excerpt}</p>
      </button>
    `
      )
      .join("");

    newsGrid.querySelectorAll(".news-card").forEach((card) => {
      card.addEventListener("click", () => {
        const article = news.find((n) => n.id === card.dataset.newsId);
        if (article) openNewsModal(article);
      });
    });
    observeReveals(newsGrid);
  }

  // Game Modal + Interactive Screenshot Switcher
  function setModalShot(idx) {
    if (!activeGameShots.length) return;
    activeShotIndex = (idx + activeGameShots.length) % activeGameShots.length;
    const shot = activeGameShots[activeShotIndex];
    modalImg.src = shot.src;
    modalImg.alt = shot.caption;
    modalCaption.textContent = `${shot.caption} (${activeShotIndex + 1}/${activeGameShots.length}) · Click to expand`;

    modalThumbs.querySelectorAll(".modal-thumb-btn").forEach((btn, i) => {
      btn.classList.toggle("is-active", i === activeShotIndex);
    });
  }

  function openGameModal(game) {
    activeGameShots =
      game.screenshots && game.screenshots.length
        ? game.screenshots
        : [{ src: game.heroImage, caption: game.name }];
    activeShotIndex = 0;

    modalTitle.textContent = game.name;
    modalSubtitle.textContent = `${game.status} · ${game.platform}`;
    modalDesc.textContent = game.summary;
    modalHighlights.innerHTML = (game.highlights || []).map((h) => `<li>${h}</li>`).join("");
    modalStores.innerHTML = (game.stores || []).map(renderStoreBadge).join("");

    if (activeGameShots.length > 1) {
      modalThumbs.style.display = "flex";
      modalThumbs.innerHTML = activeGameShots
        .map(
          (s, i) => `
        <button class="modal-thumb-btn ${i === 0 ? "is-active" : ""}" type="button" data-shot="${i}" aria-label="View screenshot ${i + 1}">
          <img src="${s.src}" alt="" />
        </button>
      `
        )
        .join("");
      modalThumbs.querySelectorAll(".modal-thumb-btn").forEach((btn) => {
        btn.addEventListener("click", () => setModalShot(Number(btn.dataset.shot)));
      });
    } else {
      modalThumbs.style.display = "none";
      modalThumbs.innerHTML = "";
    }

    setModalShot(0);

    const actions = [];
    if (game.primaryCta) {
      const ext = game.primaryCta.url.startsWith("http") ? 'target="_blank" rel="noopener"' : "";
      actions.push(
        `<a class="pill-btn pill-green" href="${game.primaryCta.url}" ${ext}>${game.primaryCta.label}</a>`
      );
    }
    if (game.secondaryCta) {
      const ext = game.secondaryCta.url.startsWith("http") ? 'target="_blank" rel="noopener"' : "";
      actions.push(
        `<a class="pill-btn pill-outline-white" href="${game.secondaryCta.url}" ${ext}>${game.secondaryCta.label}</a>`
      );
    }
    modalActions.innerHTML = actions.join("");

    gameModal.classList.add("open");
    document.body.classList.add("modal-open");
    modalClose.focus();
  }

  function closeGameModal() {
    gameModal.classList.remove("open");
    if (!newsModal.classList.contains("open") && !lightbox.classList.contains("open")) {
      document.body.classList.remove("modal-open");
    }
  }

  // News Reader Modal
  function openNewsModal(article) {
    newsModalImg.src = article.image;
    newsModalImg.alt = article.title;
    newsModalMeta.textContent = `${article.category} · ${article.date}`;
    newsModalTitle.textContent = article.title;
    newsModalContent.innerHTML = (article.body || [])
      .map((p) => `<p class="modal-desc">${p}</p>`)
      .join("");
    newsModalActions.innerHTML = article.cta
      ? `<a class="pill-btn pill-green" href="${article.cta.url}" ${
          article.cta.url.startsWith("http") ? 'target="_blank" rel="noopener"' : ""
        }>${article.cta.label}</a>`
      : "";
    newsModal.classList.add("open");
    document.body.classList.add("modal-open");
    newsModalClose.focus();
  }

  function closeNewsModal() {
    newsModal.classList.remove("open");
    if (!gameModal.classList.contains("open") && !lightbox.classList.contains("open")) {
      document.body.classList.remove("modal-open");
    }
  }

  // Fullscreen Lightbox
  function openLightbox(idx) {
    if (!activeGameShots.length) return;
    activeShotIndex = (idx + activeGameShots.length) % activeGameShots.length;
    const shot = activeGameShots[activeShotIndex];
    lightboxImg.src = shot.src;
    lightboxImg.alt = shot.caption;
    lightboxCaption.textContent = `${shot.caption} (${activeShotIndex + 1} / ${activeGameShots.length})`;
    const showNav = activeGameShots.length > 1;
    lightboxPrev.style.display = showNav ? "grid" : "none";
    lightboxNext.style.display = showNav ? "grid" : "none";
    lightbox.classList.add("open");
    document.body.classList.add("modal-open");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    if (!gameModal.classList.contains("open") && !newsModal.classList.contains("open")) {
      document.body.classList.remove("modal-open");
    }
  }

  modalBanner?.addEventListener("click", (e) => {
    if (e.target === modalClose) return;
    openLightbox(activeShotIndex);
  });

  modalClose?.addEventListener("click", closeGameModal);
  gameModal?.addEventListener("click", (e) => {
    if (e.target === gameModal) closeGameModal();
  });

  newsModalClose?.addEventListener("click", closeNewsModal);
  newsModal?.addEventListener("click", (e) => {
    if (e.target === newsModal) closeNewsModal();
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => {
    openLightbox(activeShotIndex - 1);
    setModalShot(activeShotIndex);
  });
  lightboxNext?.addEventListener("click", () => {
    openLightbox(activeShotIndex + 1);
    setModalShot(activeShotIndex);
  });
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox.classList.contains("open")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") {
        openLightbox(activeShotIndex - 1);
        setModalShot(activeShotIndex);
      }
      if (e.key === "ArrowRight") {
        openLightbox(activeShotIndex + 1);
        setModalShot(activeShotIndex);
      }
      return;
    }
    if (gameModal.classList.contains("open")) {
      if (e.key === "Escape") closeGameModal();
      if (e.key === "ArrowLeft") setModalShot(activeShotIndex - 1);
      if (e.key === "ArrowRight") setModalShot(activeShotIndex + 1);
      return;
    }
    if (newsModal.classList.contains("open")) {
      if (e.key === "Escape") closeNewsModal();
      return;
    }
    if (e.key === "ArrowLeft") setSlide(activeSlide - 1);
    if (e.key === "ArrowRight") setSlide(activeSlide + 1);
  });

  Promise.all([
    fetch("./data/releases.json").then((r) => r.json()),
    fetch("./data/news.json").then((r) => r.json()),
  ])
    .then(([releaseData, newsData]) => {
      games = Array.isArray(releaseData) ? releaseData : [];
      news = Array.isArray(newsData) ? newsData : [];
      buildHero();
      renderNews();
      renderGamesShowcase();
    })
    .catch(() => {
      if (copyEl) {
        copyEl.innerHTML = `<h1 class="switcher-title">Winterpaw Studio</h1><p class="switcher-tagline">Games that click — forged in Innsbruck.</p>`;
      }
    });
})();
