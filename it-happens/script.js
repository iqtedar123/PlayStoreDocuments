(() => {
  // Mobile navigation toggle
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const open = primaryNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        primaryNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Theme polarity switcher (Warm Paper Light <-> Deep Charcoal-Olive Dark)
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-toggle-label");
  const themeIcon = themeToggle ? themeToggle.querySelector(".theme-toggle-icon") : null;

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to Warm Paper light theme" : "Switch to Charcoal-Olive dark theme"
      );
    }
    if (themeLabel) {
      themeLabel.textContent = isDark ? "Paper" : "Dark";
    }
    if (themeIcon) {
      themeIcon.innerHTML = isDark ? "&#9728;" : "&#9790;";
    }
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem("ithappens-theme");
    } catch {
      return null;
    }
  })();

  if (savedTheme === "dark" || savedTheme === "light") {
    applyTheme(savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("ithappens-theme", next);
      } catch {
        // Ignore storage restrictions
      }
      // Keep hero preview in sync between Light & Dark foldable shots if not on Artwork
      const activeHeroTab = document.querySelector(".showcase-tab.is-active");
      if (activeHeroTab && activeHeroTab.getAttribute("data-hero-src") !== "assets/feature-graphic.png") {
        const targetTab = document.querySelector(
          next === "dark"
            ? '[data-hero-src="assets/screenshots/foldable_2_passport_dark.png"]'
            : '[data-hero-src="assets/screenshots/foldable_1_dual_pane_light.png"]'
        );
        if (targetTab) targetTab.click();
      }
    });
  }

  // Hero preview switcher
  const heroImg = document.getElementById("hero-preview-img");
  const heroExpandBtn = document.getElementById("hero-expand-btn");
  const heroCaption = document.getElementById("hero-preview-caption");
  const heroTabs = Array.from(document.querySelectorAll("[data-hero-src]"));

  heroTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const src = tab.getAttribute("data-hero-src");
      const alt = tab.getAttribute("data-hero-alt") || "";
      const caption = tab.getAttribute("data-hero-caption") || "";

      if (heroImg && src) {
        heroImg.src = src;
        heroImg.alt = alt;
      }
      if (heroCaption) {
        heroCaption.textContent = caption;
      }

      heroTabs.forEach((other) => {
        const active = other === tab;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-selected", String(active));
      });
    });
  });

  // Interactive amenity filter preview in Features section
  const amenityBtns = Array.from(document.querySelectorAll("[data-amenity]"));
  const demoCards = Array.from(document.querySelectorAll(".restroom-demo-card"));
  const demoCount = document.getElementById("demo-finder-count");
  const demoEmpty = document.getElementById("demo-finder-empty");
  const activeAmenities = new Set();

  function updateDemoList() {
    let visible = 0;
    demoCards.forEach((card) => {
      let match = true;
      activeAmenities.forEach((key) => {
        if (card.dataset[key] !== "true") match = false;
      });
      card.hidden = !match;
      if (match) visible += 1;
    });
    if (demoCount) {
      demoCount.textContent = `Showing ${visible} of ${demoCards.length} sample stops`;
    }
    if (demoEmpty) {
      demoEmpty.hidden = visible > 0;
    }
  }

  amenityBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-amenity");
      if (!key) return;
      const nowActive = !activeAmenities.has(key);
      if (nowActive) {
        activeAmenities.add(key);
      } else {
        activeAmenities.delete(key);
      }
      btn.classList.toggle("is-active", nowActive);
      btn.setAttribute("aria-pressed", String(nowActive));
      updateDemoList();
    });
  });

  // Screenshots gallery filter + Lightbox (matching Fold Battleship)
  const filterBtns = Array.from(document.querySelectorAll("[data-filter]"));
  const cards = Array.from(document.querySelectorAll(".shot-card"));
  let currentFilter = "all";

  const visibleCards = () =>
    cards.filter((card) => currentFilter === "all" || card.dataset.category === currentFilter);

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter || "all";

      filterBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });

      cards.forEach((card) => {
        const show = currentFilter === "all" || card.dataset.category === currentFilter;
        card.hidden = !show;
      });
    });
  });

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbTitle = document.getElementById("lightbox-title");
  const lbDesc = document.getElementById("lightbox-desc");
  const lbCounter = document.getElementById("lightbox-counter");
  const lbPrev = document.getElementById("lightbox-prev");
  const lbNext = document.getElementById("lightbox-next");
  const lbClose = document.getElementById("lightbox-close");

  let activeIndex = 0;

  function renderLightbox(index) {
    const list = visibleCards();
    if (!list.length || !lightbox || !lbImg) return;

    activeIndex = (index + list.length) % list.length;
    const card = list[activeIndex];

    lbImg.src = card.dataset.src || "";
    lbImg.alt = card.dataset.desc || card.dataset.title || "It happens screenshot";
    if (lbTitle) lbTitle.textContent = card.dataset.title || "";
    if (lbDesc) lbDesc.textContent = card.dataset.desc || "";
    if (lbCounter) lbCounter.textContent = `${activeIndex + 1} / ${list.length}`;
  }

  function openLightbox(card) {
    const list = visibleCards();
    const index = list.indexOf(card);
    if (index === -1 || !lightbox) return;

    renderLightbox(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }

  function openLightboxStandalone(src, title, desc) {
    if (!lightbox || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = desc || title;
    if (lbTitle) lbTitle.textContent = title;
    if (lbDesc) lbDesc.textContent = desc;
    if (lbCounter) lbCounter.textContent = "Preview";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => openLightbox(card));
  });

  if (heroExpandBtn && heroImg) {
    heroExpandBtn.addEventListener("click", () => {
      const currentSrc = heroImg.getAttribute("src") || "";
      const matchingCard = cards.find((c) => c.dataset.src === currentSrc);
      if (matchingCard) {
        if (currentFilter !== "all" && matchingCard.dataset.category !== currentFilter) {
          const allBtn = document.querySelector('[data-filter="all"]');
          if (allBtn) allBtn.click();
        }
        openLightbox(matchingCard);
      } else {
        openLightboxStandalone(
          currentSrc,
          heroCaption ? heroCaption.textContent || "It happens" : "It happens",
          heroImg.alt || ""
        );
      }
    });
  }

  if (lbPrev) lbPrev.addEventListener("click", () => renderLightbox(activeIndex - 1));
  if (lbNext) lbNext.addEventListener("click", () => renderLightbox(activeIndex + 1));
  if (lbClose) lbClose.addEventListener("click", closeLightbox);

  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") renderLightbox(activeIndex - 1);
    if (event.key === "ArrowRight") renderLightbox(activeIndex + 1);
  });
})();
