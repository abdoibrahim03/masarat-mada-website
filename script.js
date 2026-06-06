const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");
const whatsappNumber = "966531335180";
const defaultWhatsappMessage = "السلام عليكم، أرغب في حجز خدمة فاليه من مسارات مدى.";

const buildWhatsappUrl = (message) => {
  return `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodeURIComponent(message)}`;
};

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  nav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      nav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });
}

document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
  const message = link.dataset.whatsappMessage || defaultWhatsappMessage;
  link.setAttribute("href", buildWhatsappUrl(message));
});
