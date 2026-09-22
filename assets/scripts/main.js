/* Progressive enhancements; all content and navigation work without JavaScript. */
const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

const copyButton = document.querySelector("[data-copy-email]");
const copyStatus = document.querySelector(".copy-status");
if (copyButton && copyStatus && navigator.clipboard && window.isSecureContext) {
  copyButton.hidden = false;
  let resetTimer;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copyButton.dataset.copyEmail);
      copyButton.querySelector("span").textContent = "Copied!";
      copyStatus.textContent = "Email address copied to your clipboard.";
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyButton.querySelector("span").textContent = "Copy email";
        copyStatus.textContent = "";
      }, 3500);
    } catch {
      copyStatus.textContent =
        "Please select the email address below to copy it, or click it to send a message.";
    }
  });
}

const navLinks = [...document.querySelectorAll(".nav-links a")];
if ("IntersectionObserver" in window) {
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  const visibleSections = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleSections.add(entry.target.id);
        else visibleSections.delete(entry.target.id);
      });
      const current = sections.find((section) =>
        visibleSections.has(section.id),
      );
      navLinks.forEach((link) => {
        if (current && link.hash === `#${current.id}`)
          link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    },
    { rootMargin: "-10% 0px -45% 0px", threshold: 0 },
  );
  sections.forEach((section) => observer.observe(section));
}

// Small pointer response gives the layered glass depth without scroll listeners.
const art = document.querySelector(".hero-art");
const motion = window.matchMedia(
  "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
);
if (art) {
  const reset = () => {
    art.style.setProperty("--pointer-x", "0px");
    art.style.setProperty("--pointer-y", "0px");
  };
  art.addEventListener("pointermove", (event) => {
    if (!motion.matches) return;
    const box = art.getBoundingClientRect();
    art.style.setProperty(
      "--pointer-x",
      `${((event.clientX - box.left) / box.width - 0.5) * 10}px`,
    );
    art.style.setProperty(
      "--pointer-y",
      `${((event.clientY - box.top) / box.height - 0.5) * 8}px`,
    );
  });
  art.addEventListener("pointerleave", reset);
  motion.addEventListener("change", reset);
}
