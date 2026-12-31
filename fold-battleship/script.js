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

  // Hero preview switcher
  const heroImg = document.getElementById("hero-preview-img");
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

  // Gallery filter + Lightbox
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
    lbImg.alt = card.dataset.desc || card.dataset.title || "Fold Battleship screenshot";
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

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => openLightbox(card));
  });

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
