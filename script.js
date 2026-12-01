(() => {
  const header = document.getElementById("site-header");
  const inner = document.getElementById("header-inner");
  const siteMenu = document.getElementById("site-menu");
  const productsTrigger = document.querySelector(".dropdown-trigger");
  const productsMenu = document.getElementById("products-menu");

  // Responsive navigation layout measurement (wide inline vs narrow popover)
  let lastWidth = 0;

  function syncNavLayout() {
    if (!header || !inner || !siteMenu) return;

    const currentWidth = header.clientWidth;
    const isCurrentlyWide = header.classList.contains("is-wide");
    if (!isCurrentlyWide && currentWidth <= lastWidth) {
      return;
    }
    lastWidth = currentWidth;

    const wasMenuOpen = siteMenu.matches(":popover-open");

    header.classList.add("is-measuring", "is-wide");
    siteMenu.removeAttribute("popover");
    const wide = inner.scrollWidth <= inner.clientWidth;

    if (wide) {
      header.classList.add("is-wide");
      siteMenu.removeAttribute("popover");
      if (productsMenu) {
        productsMenu.setAttribute("popover", "auto");
        productsMenu.hidden = false;
      }
    } else {
      header.classList.remove("is-wide");
      siteMenu.setAttribute("popover", "auto");
      if (productsMenu) {
        productsMenu.removeAttribute("popover");
        productsMenu.hidden = true;
      }
      if (wasMenuOpen) {
        siteMenu.showPopover();
      }
    }

    requestAnimationFrame(() => {
      header.classList.remove("is-measuring");
    });
  }

  if (header && inner) {
    const ro = new ResizeObserver(syncNavLayout);
    ro.observe(header);
    syncNavLayout();
  }

  // Dropdown behavior (wide popover toggle + narrow inline disclosure)
  if (productsTrigger && productsMenu) {
    productsMenu.addEventListener("toggle", (event) => {
      productsTrigger.setAttribute("aria-expanded", String(event.newState === "open"));
    });

    productsTrigger.addEventListener("click", () => {
      if (!header?.classList.contains("is-wide")) {
        const isHidden = productsMenu.hidden;
        productsMenu.hidden = !isHidden;
        productsTrigger.setAttribute("aria-expanded", String(isHidden));
      }
    });

    // Hover preview on pointer devices when inline
    const dropdownParent = productsTrigger.closest(".nav-dropdown");
    let hoverPreview = false;

    if (dropdownParent) {
      dropdownParent.addEventListener("pointerenter", (event) => {
        if (
          header?.classList.contains("is-wide") &&
          window.matchMedia("(hover: hover)").matches &&
          event.pointerType !== "touch" &&
          !productsMenu.matches(":popover-open")
        ) {
          hoverPreview = true;
          productsMenu.showPopover({ source: productsTrigger });
        }
      });

      dropdownParent.addEventListener("pointerleave", () => {
        if (hoverPreview && productsMenu.matches(":popover-open")) {
          productsMenu.hidePopover();
          hoverPreview = false;
        }
      });

      productsTrigger.addEventListener("click", (event) => {
        if (hoverPreview) {
          hoverPreview = false;
          event.preventDefault();
        }
      });
    }
  }

  // Close mobile popover menu when clicking a nav link
  siteMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (siteMenu.matches(":popover-open")) {
        siteMenu.hidePopover();
      }
    });
  });

  // Active nav link highlight on scroll
  const navLinks = Array.from(document.querySelectorAll(".site-menu > li > a.nav-link"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href")?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if (sections.length > 0 && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const activeHref = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              const match = link.getAttribute("href") === activeHref;
              link.classList.toggle("is-active", match);
              if (match) link.setAttribute("aria-current", "page");
              else link.removeAttribute("aria-current");
            });
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // Quote Modal Dialog
  const quoteDialog = document.getElementById("quote-dialog");
  const quoteForm = document.getElementById("quote-form");
  const quoteProduct = document.getElementById("quote-product");
  const closeQuoteBtn = document.getElementById("close-quote-dialog");
  const cancelQuoteBtn = document.getElementById("cancel-quote-dialog");
  const chatPopover = document.getElementById("chat-popover");

  document.querySelectorAll("[data-open-quote]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (siteMenu?.matches(":popover-open")) {
        siteMenu.hidePopover();
      }
      if (chatPopover?.matches(":popover-open")) {
        chatPopover.hidePopover();
      }
      const product = trigger.getAttribute("data-product");
      if (product && quoteProduct) {
        quoteProduct.value = product;
      }
      quoteDialog?.showModal();
    });
  });

  function closeQuoteModal() {
    quoteDialog?.close();
  }

  closeQuoteBtn?.addEventListener("click", closeQuoteModal);
  cancelQuoteBtn?.addEventListener("click", closeQuoteModal);

  // Light dismiss on backdrop click
  quoteDialog?.addEventListener("click", (event) => {
    if (event.target === quoteDialog) {
      closeQuoteModal();
    }
  });

  quoteForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(quoteForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const product = String(formData.get("product") || "Cocopeat");
    const message = String(formData.get("message") || "").trim();

    const subject = `Quote Inquiry: ${product}${name ? ` - ${name}` : ""}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone / WhatsApp: ${phone || "N/A"}`,
      `Product Interest: ${product}`,
      "",
      "Message / Quantity:",
      message,
    ].join("\n");

    const mailtoUrl = `mailto:prabanjglobaltraders@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;

    quoteForm.reset();
    closeQuoteModal();
  });
})();
