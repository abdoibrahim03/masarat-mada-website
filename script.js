const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");
const whatsappNumber = "966531335180";
const defaultWhatsappMessage = "السلام عليكم، أرغب في حجز خدمة فاليه من مسارات مدى.";
const focusableSelector = [
  'a[href]:not([tabindex="-1"])',
  'button:not([disabled]):not([tabindex="-1"])',
  'summary:not([tabindex="-1"])',
  'input:not([disabled]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"])',
].join(",");

const buildWhatsappUrl = (message) => {
  return `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodeURIComponent(message)}`;
};

const inferAnalyticsLocation = (link) => {
  if (link.dataset.analyticsLocation) return link.dataset.analyticsLocation;
  if (link.closest(".site-header")) return "header";
  if (link.closest(".hero, .subpage-hero")) return "hero";
  if (link.closest(".contact-methods")) return "contact-card";
  if (link.closest(".whatsapp-panel")) return "whatsapp-panel";
  if (link.closest(".site-footer")) return "footer";
  if (link.classList.contains("floating-whatsapp")) return "floating";
  return "inline";
};

window.dataLayer = window.dataLayer || [];

const trackContactClick = (eventName, link) => {
  const eventData = {
    event: eventName,
    page: window.location.pathname || "/",
    placement: inferAnalyticsLocation(link),
  };

  window.dataLayer.push(eventData);

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, {
      page_path: eventData.page,
      placement: eventData.placement,
    });
  }
};

if (menuButton && nav) {
  const getNavFocusableItems = () => Array.from(nav.querySelectorAll(focusableSelector))
    .filter((item) => item instanceof HTMLElement && item.offsetParent !== null);

  const closeMenu = ({ returnFocus = false } = {}) => {
    nav.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");

    if (returnFocus) {
      menuButton.focus();
    }
  };

  const openMenu = () => {
    nav.classList.add("is-open");
    menuButton.setAttribute("aria-expanded", "true");
    getNavFocusableItems()[0]?.focus();
  };

  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.contains("is-open");

    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  nav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!nav.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu({ returnFocus: true });
      return;
    }

    if (event.key !== "Tab") return;

    const focusableItems = getNavFocusableItems();
    if (!focusableItems.length) {
      event.preventDefault();
      return;
    }

    const firstItem = focusableItems[0];
    const lastItem = focusableItems[focusableItems.length - 1];

    if (event.shiftKey && document.activeElement === firstItem) {
      event.preventDefault();
      lastItem.focus();
    } else if (!event.shiftKey && document.activeElement === lastItem) {
      event.preventDefault();
      firstItem.focus();
    }
  });
}

document.querySelectorAll(".site-nav a[href]").forEach((link) => {
  const rawHref = link.getAttribute("href");
  if (!rawHref || rawHref.startsWith("#")) return;

  const linkUrl = new URL(rawHref, window.location.origin);
  if (linkUrl.hash) return;

  const linkPath = linkUrl.pathname.replace(/\/index\.html$/, "/");
  const currentPath = window.location.pathname.replace(/\/index\.html$/, "/");

  if (linkPath === currentPath) {
    link.setAttribute("aria-current", "page");
  }
});

document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
  const message = link.dataset.whatsappMessage || defaultWhatsappMessage;
  link.setAttribute("href", buildWhatsappUrl(message));
  link.addEventListener("click", () => trackContactClick("whatsapp_click", link));
});

document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
  link.addEventListener("click", () => trackContactClick("phone_click", link));
});

document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
  link.addEventListener("click", () => trackContactClick("email_click", link));
});

document.querySelectorAll("[data-field-track]").forEach((track) => {
  const group = track.querySelector(".field-group");
  if (!group) return;

  const duplicateGroup = group.cloneNode(true);
  duplicateGroup.setAttribute("aria-hidden", "true");
  duplicateGroup.querySelectorAll("img").forEach((image) => image.setAttribute("alt", ""));
  track.append(duplicateGroup);
  track.classList.add("is-ready");
});

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const revealSelectors = [
  ".section-heading",
  ".intro-visual",
  ".intro-content",
  ".intro-highlights > *",
  ".field-heading > *",
  ".field-marquee",
  ".field-proof > *",
  ".why-card",
  ".service-card",
  ".service-links a",
  ".split-layout > *",
  ".insight-panel",
  ".landing-card",
  ".journey-step",
  ".related-box > *",
  ".image-panel",
  ".content-panel",
  ".process-step",
  ".faq-grid > *",
  ".faq-list details",
  ".contact-grid > *",
  ".article-body > section",
  ".article-body .inline-cta",
  ".article-aside",
].join(",");

const setupScrollReveal = () => {
  const revealItems = Array.from(document.querySelectorAll(revealSelectors))
    .filter((item) => item instanceof HTMLElement && !item.closest(".hero, .subpage-hero"));

  if (!revealItems.length) return;

  if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  revealItems.forEach((item, index) => {
    item.classList.add("reveal-on-scroll");
    item.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 70}ms`);
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, {
    rootMargin: "0px 0px -12% 0px",
    threshold: 0.16,
  });

  revealItems.forEach((item) => revealObserver.observe(item));
};

setupScrollReveal();
