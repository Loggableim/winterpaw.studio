(() => {
  const RELEASES = [
    {
      id: "lastbrowser",
      code: "LB",
      accent: "accent-ice",
      name: "LastBrowser",
      category: "apps",
      status: "Live · Open Source",
      platform: "Windows & Linux Preview · GPL-3.0",
      summary:
        "Local-first desktop browser with vertical tabs, isolated Spaces, native ConPTY terminal & built-in Sidekick AI sidebar.",
      highlights: [
        "Isolated multi-account Spaces with separate cookies, storage & session snapshots",
        "Built-in PowerShell/CMD ConPTY terminal and Chrome MV3 extension support",
        "Integrated Sidekick AI sidebar + MCP Hub with zero hidden cloud telemetry",
      ],
      tags: ["Local-First", "Electron", "GPL-3.0"],
      links: [
        { label: "Visit lastbrowser.com", url: "https://lastbrowser.com", primary: true },
        { label: "GitHub", url: "https://github.com/Loggableim/lastbrowser" },
      ],
    },
    {
      id: "sidekick",
      code: "SK",
      accent: "accent-ice",
      name: "Sidekick",
      category: "apps",
      status: "Live",
      platform: "Windows Desktop · BYOK",
      summary:
        "Standalone AI agent desktop with project teams, role templates, tool-approval workflows & MCP/Composio connectors.",
      highlights: [
        "Organize multi-agent project teams with customizable role templates",
        "Explicit approval flow before agents run external tools or connectors",
        "Connect your own LLM providers, MCP servers, and Composio integrations",
      ],
      tags: ["AI Agent", "BYOK", "Windows"],
      links: [{ label: "Visit getsidekick.tech", url: "https://getsidekick.tech", primary: true }],
    },
    {
      id: "craftera",
      code: "CR",
      accent: "accent-green",
      name: "Craftera",
      category: "games",
      status: "Active Dev",
      platform: "Desktop UGC Platform · BYOK",
      summary:
        "AI-native UGC game platform with integrated WYSIWYG studio, sandboxed runtime & multi-LLM creation workflow.",
      highlights: [
        "One client for building, publishing, discovering, and playing user-made experiences",
        "Default-DENY sandbox capability model with isolated per-experience saves",
        "Deterministic simulation kernel & AI Game Factory powered by your own LLMs",
      ],
      tags: ["UGC Platform", "AI-Native", "BYOK"],
      links: [
        { label: "View on GitHub", url: "https://github.com/Loggableim/Craftera", primary: true },
      ],
    },
    {
      id: "ltth",
      code: "LT",
      accent: "accent-green",
      name: "LTTH",
      category: "apps",
      status: "Live",
      platform: "Windows / Node.js · 37 Plugins",
      summary:
        "PupCid's Little TikTool Helper — TikTok LIVE streaming suite with OBS overlays, alerts, TTS, minigames & OpenAI memory.",
      highlights: [
        "37 modular plugins covering OBS overlays, TTS voices, chat commands & donation minigames",
        "Real-time Socket.IO architecture with Go launcher and ~2,400 unit tests",
        "OpenAI integration with persistent vector memory for interactive LIVE streams",
      ],
      tags: ["Streaming", "Node.js", "37 Plugins"],
      links: [
        { label: "Visit ltth.app", url: "https://ltth.app", primary: true },
        { label: "GitHub", url: "https://github.com/Loggableim/ltth.app" },
      ],
    },
    {
      id: "wordstructor",
      code: "WS",
      accent: "accent-amber",
      name: "WordStructor",
      category: "apps",
      status: "Live",
      platform: "Windows Desktop · Offline AI",
      summary:
        "Multi-brand AI book studio for writing complete fiction & nonfiction books 100% offline with local LLMs (Ollama).",
      highlights: [
        "Supports 100% offline local Ollama models as well as OpenAI & DeepSeek",
        "HWID licensing, 14-day trial, and 30-day offline cache built in",
        "Paired with KDPTranslator for parallel multi-agent EPUB book translation",
      ],
      tags: ["Offline AI", "Publishing", "Windows"],
      links: [{ label: "Visit wordstructor.com", url: "https://wordstructor.com", primary: true }],
    },
    {
      id: "parcel-blast",
      code: "PB",
      accent: "accent-amber",
      name: "Parcel Blast",
      category: "games",
      status: "Indie Release",
      platform: "Windows · Solo & Local WLAN",
      summary:
        "Fast-paced 1v1 puzzle game for Windows — rotate falling parcel pairs, trigger color chains & rattle your opponent's stack.",
      highlights: [
        "Snappy arcade color-chain combos designed for quick competitive rounds",
        "Play solo against Sprinter AI or head-to-head on the same local WLAN",
        "Zero microtransactions, zero always-online DRM",
      ],
      tags: ["1v1 Puzzle", "Local WLAN", "Windows"],
      links: [
        {
          label: "Landing Page Repo",
          url: "https://github.com/Loggableim/parcelblast-site",
          primary: true,
        },
      ],
    },
    {
      id: "snail-translate",
      code: "SN",
      accent: "accent-ice",
      name: "Snail Translate",
      category: "apps",
      status: "Active Dev",
      platform: "Android / Flutter · Realtime AI",
      summary:
        "Two people, two headsets, one language. Live realtime conversation translator with session-level BYOK & direct P2P APK sharing.",
      highlights: [
        "Low-latency 24kHz PCM16 audio streaming with barge-in and live transcripts",
        "Host brings their own OpenAI, Gemini Live, or Ollama key — guest needs none",
        "Share the signed Android APK directly from the host device over local Wi-Fi or QR",
      ],
      tags: ["Flutter", "Realtime AI", "BYOK"],
      links: [
        {
          label: "View on GitHub",
          url: "https://github.com/Loggableim/snail-translate",
          primary: true,
        },
      ],
    },
    {
      id: "ceo-empire",
      code: "CE",
      accent: "accent-green",
      name: "CEO EMPIRE",
      category: "games",
      status: "In Development",
      platform: "Craftera Kernel · Isometric Sim",
      summary:
        "Isometric company simulation built directly on top of the deterministic Craftera simulation kernel.",
      highlights: [
        "Showcase title proving the Craftera simulation engine in real gameplay",
        "Deterministic tick & state-hash architecture for fair speed controls & saves",
        "Currently in active closed development",
      ],
      tags: ["Simulation", "Craftera", "In Dev"],
      links: [],
    },
    {
      id: "certumsigner",
      code: "CS",
      accent: "",
      name: "CertumSigner & Dev Tools",
      category: "tools",
      status: "Open Source",
      platform: "Python / Astro · Utilities",
      summary:
        "Practical developer & publisher tools built for real shipping workflows — CertumSigner, KDPTranslator & Color Helper.",
      highlights: [
        "CertumSigner: Simple desktop GUI for Certum Cloud Code Signing on Windows",
        "KDPTranslator: Local multi-agent EPUB translator for self-publishers",
        "Color Helper: Fast browser-based color picker, palette & contrast toolkit",
      ],
      tags: ["Open Source", "Python", "Utilities"],
      links: [
        {
          label: "CertumSigner",
          url: "https://github.com/Loggableim/certumsigner",
          primary: true,
        },
        { label: "KDPTranslator", url: "https://github.com/Loggableim/kdptranslator" },
        { label: "Color Helper", url: "https://github.com/Loggableim/color-helper" },
      ],
    },
  ];

  const grid = document.getElementById("release-grid");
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

  let activeCategory = "all";
  let searchQuery = "";

  function renderCards() {
    if (!grid) return;
    const q = searchQuery.trim().toLowerCase();
    const filtered = RELEASES.filter((item) => {
      const catOk = activeCategory === "all" || item.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      const haystack = `${item.name} ${item.summary} ${item.tags.join(" ")} ${item.platform}`.toLowerCase();
      return haystack.includes(q);
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">No releases matched &ldquo;${q.replace(/</g, "&lt;")}&rdquo;. Try another keyword or switch back to <strong>All</strong>.</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (item) => `
      <button class="release-card" type="button" data-id="${item.id}">
        <div>
          <div class="card-top">
            <div class="card-icon ${item.accent}">${item.code}</div>
            <span class="card-status">${item.status}</span>
          </div>
          <h3>${item.name}</h3>
          <p>${item.summary}</p>
        </div>
        <div class="tag-row">
          ${item.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
        </div>
      </button>
    `
      )
      .join("");

    grid.querySelectorAll(".release-card").forEach((card) => {
      card.addEventListener("click", () => {
        const project = RELEASES.find((r) => r.id === card.dataset.id);
        if (project) openModal(project);
      });
    });
  }

  function openModal(project) {
    if (!modal) return;
    modalIcon.className = `card-icon ${project.accent}`;
    modalIcon.textContent = project.code;
    modalTitle.textContent = project.name;
    modalSubtitle.textContent = `${project.status} · ${project.platform}`;
    modalDesc.textContent = project.summary;
    modalHighlights.innerHTML = project.highlights.map((h) => `<li>${h}</li>`).join("");
    modalTags.innerHTML = project.tags.map((t) => `<span class="tag">${t}</span>`).join("");
    modalActions.innerHTML =
      project.links.length > 0
        ? project.links
            .map(
              (l) =>
                `<a class="btn ${l.primary ? "btn-primary" : "btn-secondary"}" href="${l.url}" target="_blank" rel="noopener">${l.label} &#8599;</a>`
            )
            .join("")
        : `<span class="tag">Private / Early Build</span>`;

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
      !modal.classList.contains("open")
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

  // Mobile nav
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

  // Brand motion preview controls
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

  // 1-click copy for swatches & manifest URL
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
        // Ignore clipboard errors in restricted contexts
      }
    });
  });

  renderCards();
})();
