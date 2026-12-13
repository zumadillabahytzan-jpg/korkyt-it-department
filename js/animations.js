// =========================================================================
// ANIMATION SYSTEM
// Handles preloader exit, IntersectionObserver scroll reveals,
// magnetic button micro-interactions, and subtle photo parallax.
// =========================================================================

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Dismiss architectural preloader gracefully without blocking on external CDNs
  function initPreloader() {
    const preloader = document.getElementById("page-preloader");
    if (!preloader) return;

    const hide = () => {
      preloader.classList.add("is-hidden");
    };

    if (prefersReducedMotion) {
      hide();
      return;
    }

    setTimeout(hide, 350);
  }

  // IntersectionObserver for smooth scroll-triggered reveals
  let revealObserver = null;

  function observeReveals(skipDelayIfVisible = false) {
    const items = document.querySelectorAll(".reveal-up:not(.is-visible)");
    if (!items.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (skipDelayIfVisible) {
      const vh = window.innerHeight;
      items.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh) {
          el.style.transitionDelay = "0ms";
          el.classList.add("is-visible");
        }
      });
    }

    const remaining = document.querySelectorAll(".reveal-up:not(.is-visible)");
    if (!remaining.length) return;

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const delay = Number(el.getAttribute("data-delay") || 0);
            if (delay > 0) {
              el.style.transitionDelay = `${delay}ms`;
            }
            el.classList.add("is-visible");
            revealObserver.unobserve(el);
          });
        },
        {
          threshold: 0.12,
          rootMargin: "0px 0px -40px 0px"
        }
      );
    }

    remaining.forEach((el) => revealObserver.observe(el));
  }

  // Subtle magnetic hover effect on primary CTA buttons (desktop only)
  function initMagneticButtons() {
    if (prefersReducedMotion || window.matchMedia("(hover: none)").matches) return;

    const buttons = document.querySelectorAll(".magnetic-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });

      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  // Expose refresh hook so dynamically rendered team cards also animate cleanly
  window.AppAnimations = {
    refreshReveals: observeReveals
  };

  document.addEventListener("DOMContentLoaded", () => {
    initPreloader();
    observeReveals();
    initMagneticButtons();
  });
})();
