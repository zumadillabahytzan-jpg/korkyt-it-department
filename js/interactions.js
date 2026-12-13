// =========================================================================
// UI INTERACTIONS
// Sticky navbar, sliding nav underline, scroll-spy, mobile drawer,
// organizational hierarchy tree, dual-photo toggling, and lightbox.
// =========================================================================

(function () {
  "use strict";

  let activeSectionId = "home";

  // Position the animated underline under a desktop nav link
  function moveNavIndicator(targetLink) {
    const indicator = document.getElementById("nav-indicator");
    const navList = document.getElementById("nav-list");
    if (!indicator || !navList || !targetLink) return;

    const listRect = navList.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    if (linkRect.width === 0) return;

    indicator.style.width = `${linkRect.width - 20}px`;
    indicator.style.transform = `translateX(${linkRect.left - listRect.left + 10}px)`;
    indicator.style.opacity = "1";
  }

  function syncActiveNavIndicator() {
    const activeLink = document.querySelector(`.primary-nav .nav-link[data-nav-link="#${activeSectionId}"]`);
    if (activeLink) {
      moveNavIndicator(activeLink);
    }
  }

  // Sticky Header + Active Section ScrollSpy
  function initHeaderAndScrollSpy() {
    const header = document.getElementById("site-header");
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const desktopLinks = document.querySelectorAll(".primary-nav .nav-link");
    const mobileLinks = document.querySelectorAll(".mobile-nav-link");

    function updateScrollState() {
      const scrollY = window.scrollY;
      if (header) {
        header.classList.toggle("is-scrolled", scrollY > 24);
      }

      const probeY = scrollY + Math.min(window.innerHeight * 0.34, 240);
      let current = sections[0] ? sections[0].id : "home";

      for (const sec of sections) {
        if (probeY >= sec.offsetTop) {
          current = sec.id;
        }
      }

      // Activate Contact if scrolled to very bottom
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24 && sections.length) {
        current = sections[sections.length - 1].id;
      }

      if (current !== activeSectionId) {
        activeSectionId = current;
        desktopLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("data-nav-link") === `#${current}`);
        });
        mobileLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("data-nav-link") === `#${current}`);
        });
        syncActiveNavIndicator();
      }
    }

    desktopLinks.forEach((link) => {
      link.addEventListener("mouseenter", () => moveNavIndicator(link));
    });

    const navList = document.getElementById("nav-list");
    if (navList) {
      navList.addEventListener("mouseleave", syncActiveNavIndicator);
    }

    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", () => {
      updateScrollState();
      syncActiveNavIndicator();
    });

    updateScrollState();
    requestAnimationFrame(syncActiveNavIndicator);
  }

  // Smooth Anchor Navigation & Mobile Drawer
  function initNavigationAndDrawer() {
    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const drawer = document.getElementById("mobile-drawer");

    function setDrawerOpen(open) {
      if (!toggleBtn || !drawer) return;
      toggleBtn.setAttribute("aria-expanded", String(open));
      drawer.setAttribute("aria-hidden", String(!open));
      drawer.classList.toggle("is-open", open);
      document.body.classList.toggle("is-menu-open", open);

      // Update accessible label if translation helper is loaded
      if (window.AppI18n && window.AppI18n.getText) {
        const key = open ? "nav.menuClose" : "nav.menuOpen";
        toggleBtn.setAttribute("aria-label", window.AppI18n.getText(key));
      }
    }

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", () => {
        const isOpen = drawer.classList.contains("is-open");
        setDrawerOpen(!isOpen);
      });

      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) {
          setDrawerOpen(false);
          toggleBtn.focus();
        }
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth >= 1080 && drawer.classList.contains("is-open")) {
          setDrawerOpen(false);
        }
      });
    }

    // Smooth scroll for all internal anchor links
    document.addEventListener("click", (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      if (drawer && drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
      }

      const headerHeight = document.getElementById("site-header")?.offsetHeight || 78;
      const top = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - headerHeight + 4);

      window.scrollTo({
        top,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      });
    });
  }

  // Interactive Organizational Hierarchy Diagram
  function initHierarchyDiagram() {
    const tree = document.getElementById("org-tree");
    if (!tree) return;

    const nodes = tree.querySelectorAll(".org-node");
    nodes.forEach((node) => {
      node.addEventListener("click", () => {
        nodes.forEach((n) => {
          const isTarget = n === node;
          n.classList.toggle("is-selected", isTarget);
          n.setAttribute("aria-expanded", String(isTarget));
        });
      });
    });
  }

  // Dual-Photo Switching (Tap / Button for Mobile & Keyboard Accessibility)
  function initPhotoSwitches() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".js-photo-toggle");
      if (!btn) return;

      const card = btn.closest("[data-photo-container]");
      if (!card) return;

      const flipped = card.classList.toggle("is-flipped");
      btn.setAttribute("aria-pressed", String(flipped));
      const countEl = btn.querySelector(".js-photo-state");
      if (countEl) {
        countEl.textContent = flipped ? "2 / 2" : "1 / 2";
      }
    });
  }

  // Gallery Lightbox
  function initLightbox() {
    const lightbox = document.getElementById("gallery-lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const closeBtn = document.getElementById("lightbox-close");
    if (!lightbox || !lightboxImg || !closeBtn) return;

    let lastTrigger = null;

    function openLightbox(src, alt, trigger) {
      lastTrigger = trigger || null;
      lightboxImg.src = src;
      lightboxImg.alt = alt || "";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-lightbox-open");
      closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-lightbox-open");
      lightboxImg.removeAttribute("src");
      if (lastTrigger) lastTrigger.focus();
    }

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest(".js-gallery-trigger");
      if (trigger) {
        const img = trigger.querySelector("img");
        if (img) openLightbox(img.src, img.alt, trigger);
        return;
      }

      if (e.target === lightbox || e.target.closest("#lightbox-close")) {
        closeLightbox();
      }
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("is-open")) {
        closeLightbox();
      }
    });
  }

  window.AppInteractions = {
    syncNavIndicator: syncActiveNavIndicator
  };

  document.addEventListener("DOMContentLoaded", () => {
    initHeaderAndScrollSpy();
    initNavigationAndDrawer();
    initHierarchyDiagram();
    initPhotoSwitches();
    initLightbox();
  });
})();
