// =========================================================================
// MAIN APPLICATION CONTROLLER (js/main.js)
// Renders dynamic sections from config.js and controls the KZ/RU/EN
// multilingual engine, language persistence, and dynamic URLs.
// =========================================================================

(function () {
  "use strict";

  const STORAGE_KEY = "korkyt_it_language";
  let currentLang = (typeof SITE_CONFIG !== "undefined" && SITE_CONFIG.defaultLanguage) || "kz";

  // Helper to resolve dot-separated translation keys like "hero.pillars.0"
  function getNestedValue(obj, path) {
    return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function getText(key, lang = currentLang) {
    const dict = translations[lang] || translations.kz;
    const val = getNestedValue(dict, key);
    return val !== undefined ? val : key;
  }

  // Render all 5 social icons (Instagram, Facebook, WhatsApp, Telegram, Email)
  // Active <a> when URL/email is set in config.js; clean non-broken <span> otherwise
  function renderSocialLinks(member, dict) {
    const channels = [
      {
        key: "instagram",
        val: member.instagram,
        label: dict.team.socialLabels.instagram,
        href: (v) => v,
        icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5"></rect>
          <circle cx="12" cy="12" r="4"></circle>
          <circle cx="17.5" cy="6.5" r="1"></circle>
        </svg>`
      },
      {
        key: "facebook",
        val: member.facebook,
        label: dict.team.socialLabels.facebook,
        href: (v) => v,
        icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
        </svg>`
      },
      {
        key: "whatsapp",
        val: member.whatsapp,
        label: dict.team.socialLabels.whatsapp,
        href: (v) => v,
        icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
        </svg>`
      },
      {
        key: "telegram",
        val: member.telegram,
        label: dict.team.socialLabels.telegram,
        href: (v) => v,
        icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
          <path d="M22 2L11 13"></path>
          <path d="M22 2L15 22L11 13L2 9L22 2Z"></path>
        </svg>`
      },
      {
        key: "email",
        val: member.email,
        label: dict.team.socialLabels.email,
        href: (v) => (v.startsWith("mailto:") ? v : `mailto:${v}`),
        icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="2"></rect>
          <path d="m22 7-10 6L2 7"></path>
        </svg>`
      }
    ];

    const items = channels.map((ch) => {
      const raw = (ch.val || "").trim();
      if (raw !== "") {
        const targetAttr = ch.key === "email" ? "" : 'target="_blank" rel="noopener noreferrer"';
        return `
          <a href="${ch.href(raw)}" ${targetAttr}
             class="social-icon-link" aria-label="${member.name} — ${ch.label}" title="${ch.label}">
            ${ch.icon}
          </a>`;
      }
      return `
        <span class="social-icon-link is-pending" title="${ch.label}" aria-label="${member.name} — ${ch.label}">
          ${ch.icon}
        </span>`;
    });

    return `<div class="social-links">${items.join("")}</div>`;
  }

  // Helper to get member role translated if roleKey is set, otherwise fallback to member.position
  function getMemberRole(member, dict) {
    if (member.roleKey && dict.team.roles[member.roleKey]) {
      return dict.team.roles[member.roleKey];
    }
    return member.position || "";
  }

  // =========================================================================
  // RENDER SECTION 03: DEPARTMENT HEAD SPOTLIGHT
  // Uses the verified head entry from teamMembers in js/config.js
  // =========================================================================
  function renderHeadSection(lang) {
    const container = document.getElementById("head-spotlight");
    if (!container || typeof teamMembers === "undefined") return;

    const dict = translations[lang] || translations.kz;
    const head = teamMembers.find((m) => m.isHead) || teamMembers[0];
    if (!head) return;

    const roleText = getMemberRole(head, dict);
    const hasBothImages = Boolean(head.imageFront && head.imageBack);
    const socialsHtml = renderSocialLinks(head, dict);

    container.innerHTML = `
      <div class="head-portrait-col reveal-up">
        <div class="head-portrait-frame${hasBothImages ? " has-dual-photo" : ""}" data-photo-container>
          ${head.imageFront
            ? `<img src="${head.imageFront}" alt="${head.name} — ${roleText}" class="portrait-img portrait-front" decoding="async" />`
            : `<div class="team-photo-placeholder">${head.name.slice(0, 2)}</div>`}
          ${head.imageBack
            ? `<img src="${head.imageBack}" alt="${head.name} — ${roleText}" class="portrait-img portrait-back" loading="lazy" decoding="async" />
               <span class="scan-beam" aria-hidden="true"></span>`
            : ""}
          ${hasBothImages
            ? `<button type="button" class="head-toggle-btn js-photo-toggle" aria-pressed="false" aria-label="${dict.head.photoToggle}">
                 <span class="js-photo-state">1 / 2</span>
               </button>`
            : ""}
        </div>

        <div class="head-exp-pill">
          <span class="head-exp-label">${dict.head.experienceLabel}</span>
          <span class="head-exp-value">${head.experience} ${dict.head.yearsUnit}</span>
        </div>
      </div>

      <div class="head-info-col reveal-up" data-delay="100">
        <span class="section-eyebrow">${dict.head.eyebrow}</span>
        <div class="head-role-badge">${roleText}</div>
        <h2 class="head-name">${head.name}</h2>

        <div class="head-mandate-box">
          <div class="head-mandate-title">${dict.head.mandateTitle}</div>
          <p class="head-mandate-text">${dict.head.mandateText}</p>
        </div>

        ${socialsHtml ? `<div class="head-socials">${socialsHtml}</div>` : ""}
      </div>
    `;
  }

  // =========================================================================
  // RENDER SECTION 04: TEAM GRID (ALL 6 EMPLOYEES)
  // Populated dynamically from teamMembers in js/config.js
  // =========================================================================
  function renderTeamSection(lang) {
    const grid = document.getElementById("team-grid");
    if (!grid || typeof teamMembers === "undefined") return;

    const dict = translations[lang] || translations.kz;

    grid.innerHTML = teamMembers
      .map((member, index) => {
        const roleText = getMemberRole(member, dict);
        const hasBoth = Boolean(member.imageFront && member.imageBack);
        const socialsHtml = renderSocialLinks(member, dict);
        const delay = (index % 3) * 80;

        return `
          <article class="team-card reveal-up${hasBoth ? " has-dual-photo" : ""}" data-delay="${delay}" data-photo-container>
            <div class="team-photo-stage">
              ${member.imageFront
                ? `<img src="${member.imageFront}" alt="${member.name} — ${roleText}" class="team-photo team-photo-front" loading="lazy" decoding="async" width="900" height="1350" />`
                : `<div class="team-photo-placeholder">${member.name.slice(0, 2)}</div>`}

              ${member.imageBack
                ? `<img src="${member.imageBack}" alt="${member.name} — ${roleText}" class="team-photo team-photo-back" loading="lazy" decoding="async" width="900" height="1350" />
                   <span class="scan-beam" aria-hidden="true"></span>`
                : ""}

              ${hasBoth
                ? `<button type="button" class="photo-switch-btn js-photo-toggle" aria-pressed="false" aria-label="${member.name} — ${dict.team.photoSwitchLabel}" title="${dict.team.photoSwitchLabel}">
                     <span class="js-photo-state">1 / 2</span>
                   </button>`
                : ""}

              <span class="team-card-exp-badge">${member.experience} ${dict.team.yearsUnit}</span>
            </div>

            <div class="team-card-body">
              <h3 class="team-card-name">${member.name}</h3>
              <p class="team-card-role">${roleText}</p>

              <div class="team-card-meta">
                <span class="team-card-exp-text">${dict.team.experiencePrefix} ${member.experience} ${dict.team.yearsUnit}</span>
                ${socialsHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Render Department Gallery Strip (gal1, gal2, gal3)
  function renderGallery(lang) {
    const container = document.getElementById("gallery-triptych");
    if (!container || typeof SITE_CONFIG === "undefined") return;

    container.innerHTML = SITE_CONFIG.galleryPhotos
      .map((photo) => {
        const alt = getText(photo.altKey, lang);
        return `
          <button type="button" class="gallery-item js-gallery-trigger" aria-label="${alt}">
            <img src="${photo.src}" alt="${alt}" loading="lazy" decoding="async" />
          </button>
        `;
      })
      .join("");
  }

  // Render Optional Verified Contact Info from config.js (only when non-empty)
  function renderOptionalContacts(lang) {
    const list = document.getElementById("contact-links-list");
    if (!list || typeof SITE_CONFIG === "undefined") return;

    // Remove previously injected optional items before re-rendering
    list.querySelectorAll(".js-optional-contact").forEach((el) => el.remove());

    const dict = translations[lang] || translations.kz;
    const { email, phone, address } = SITE_CONFIG.contact || {};

    if (email && email.trim() !== "") {
      list.insertAdjacentHTML(
        "beforeend",
        `<div class="contact-link-item js-optional-contact">
           <dt>${dict.contact.emailLabel}</dt>
           <dd><a href="mailto:${email}">${email}</a></dd>
         </div>`
      );
    }

    if (phone && phone.trim() !== "") {
      list.insertAdjacentHTML(
        "beforeend",
        `<div class="contact-link-item js-optional-contact">
           <dt>${dict.contact.phoneLabel}</dt>
           <dd><a href="tel:${phone.replace(/\s+/g, "")}">${phone}</a></dd>
         </div>`
      );
    }

    if (address && address.trim() !== "") {
      list.insertAdjacentHTML(
        "beforeend",
        `<div class="contact-link-item js-optional-contact">
           <dt>${dict.contact.addressLabel}</dt>
           <dd><span>${address}</span></dd>
         </div>`
      );
    }
  }

  // =========================================================================
  // LANGUAGE SWITCHER ENGINE (KZ / RU / EN)
  // Updates all texts, metadata, dynamic blocks, and university URLs
  // =========================================================================
  function setLanguage(lang) {
    if (!translations[lang]) lang = "kz";
    currentLang = lang;

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {
      // Ignore storage restrictions
    }

    const dict = translations[lang];

    // Update HTML lang attribute & SEO metadata
    document.documentElement.lang = lang === "kz" ? "kk" : lang;
    document.title = dict.meta.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", dict.meta.description);

    // Update all static [data-i18n] nodes
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = getNestedValue(dict, key);
      if (val !== undefined) el.textContent = val;
    });

    // Update [data-i18n-aria] attributes
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      const val = getNestedValue(dict, key);
      if (val !== undefined) el.setAttribute("aria-label", val);
    });

    // Update [data-i18n-alt] attributes
    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      const key = el.getAttribute("data-i18n-alt");
      const val = getNestedValue(dict, key);
      if (val !== undefined) el.setAttribute("alt", val);
    });

    // Update [data-i18n-placeholder] attributes
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      const val = getNestedValue(dict, key);
      if (val !== undefined) el.setAttribute("placeholder", val);
    });

    // Update active state on all language switcher buttons
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    // Update official language-specific university links
    if (typeof SITE_CONFIG !== "undefined") {
      const uniUrl = SITE_CONFIG.universityUrls[lang] || SITE_CONFIG.universityUrls.kz;
      const cleanLabel = uniUrl.replace(/^https?:\/\//, "");

      document.querySelectorAll(".js-university-link").forEach((a) => {
        a.setAttribute("href", uniUrl);
      });
      document.querySelectorAll(".js-university-url-label").forEach((el) => {
        el.textContent = cleanLabel;
      });
      document.querySelectorAll(".js-helpdesk-link").forEach((a) => {
        a.setAttribute("href", SITE_CONFIG.helpdeskUrl);
      });
    }

    // Re-render dynamic blocks
    renderHeadSection(lang);
    renderTeamSection(lang);
    renderGallery(lang);
    renderOptionalContacts(lang);

    // Refresh scroll reveal observer & nav underline width
    if (window.AppAnimations && window.AppAnimations.refreshReveals) {
      window.AppAnimations.refreshReveals(true);
    }
    if (window.AppInteractions && window.AppInteractions.syncNavIndicator) {
      requestAnimationFrame(() => window.AppInteractions.syncNavIndicator());
    }
    window.dispatchEvent(new CustomEvent("korkyt:langchange", { detail: { lang } }));
  }

  function initLanguageSwitcher() {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (_) {
      saved = null;
    }

    const initial = saved && translations[saved] ? saved : currentLang;
    setLanguage(initial);

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang");
        if (nextLang && nextLang !== currentLang) {
          setLanguage(nextLang);
        }
      });
    });
  }

  window.AppI18n = {
    getText,
    setLanguage,
    getCurrentLanguage: () => currentLang
  };

  document.addEventListener("DOMContentLoaded", initLanguageSwitcher);
})();
