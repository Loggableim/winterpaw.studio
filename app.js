(() => {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".release-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      cards.forEach((card) => {
        const match = target === "all" || card.dataset.category === target;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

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

  document.querySelectorAll(".swatch-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const hex = btn.dataset.copy;
      const hexEl = btn.querySelector(".swatch-hex");
      if (!hex || !hexEl) return;
      try {
        await navigator.clipboard.writeText(hex);
        const original = hexEl.textContent;
        hexEl.textContent = "Copied!";
        setTimeout(() => {
          hexEl.textContent = original;
        }, 1100);
      } catch {
        // Clipboard API unavailable in non-HTTPS context
      }
    });
  });
})();
