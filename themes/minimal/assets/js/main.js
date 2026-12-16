(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const toggle = document.querySelector("#toggle-research");
  if (toggle) {
    const showResearch = (all) => {
      document.querySelectorAll("[data-extra]").forEach(row => row.hidden = !all);
      document.querySelector("#research-h").textContent = all ? "Research" : "Selected research";
      toggle.textContent = all ? "Show selected ↑" : "All research →";
      toggle.setAttribute("aria-expanded", String(all));
    };
    toggle.hidden = false;
    showResearch(false);
    toggle.addEventListener("click", () => showResearch(toggle.getAttribute("aria-expanded") !== "true"));
  }

  const posts = document.querySelector("#posts");
  if (posts) {
    const controls = document.querySelector(".post-controls");
    const [previous, next] = controls.querySelectorAll("button");
    const updateControls = () => {
      const end = posts.scrollWidth - posts.clientWidth;
      controls.hidden = end <= 1;
      previous.disabled = posts.scrollLeft <= 1;
      next.disabled = posts.scrollLeft >= end - 1;
    };
    const step = (direction) => {
      const width = posts.firstElementChild.getBoundingClientRect().width;
      const current = Math.round(posts.scrollLeft / width);
      posts.scrollLeft = (current + direction) * width;
      updateControls();
    };
    previous.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    posts.addEventListener("scroll", updateControls, { passive: true });
    new ResizeObserver(updateControls).observe(posts);
    updateControls();
  }

  // Photo lightbox (click to enlarge)
  const photoImgs = document.querySelectorAll(".photostrip__item img");
  if (photoImgs.length) {
    let lb, lbImg, lbCap, lbClose, lastFocus;

    const buildLightbox = () => {
      lb = document.createElement("div");
      lb.className = "lightbox";
      lb.setAttribute("role", "dialog");
      lb.setAttribute("aria-modal", "true");
      lb.hidden = true;
      lbClose = document.createElement("button");
      lbClose.className = "lightbox__close";
      lbClose.type = "button";
      lbClose.setAttribute("aria-label", "Close");
      lbClose.textContent = "×";
      lbImg = document.createElement("img");
      lbImg.className = "lightbox__img";
      lbImg.alt = "";
      lbCap = document.createElement("p");
      lbCap.className = "lightbox__caption";
      lb.append(lbClose, lbImg, lbCap);
      document.body.appendChild(lb);

      lb.addEventListener("click", (e) => {
        if (e.target === lb || e.target === lbClose) closeLightbox();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !lb.hidden) closeLightbox();
      });
    };

    const openLightbox = (img) => {
      if (!lb) buildLightbox();
      lastFocus = img;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || "";
      const cap = img.closest("figure") && img.closest("figure").querySelector("figcaption");
      lbCap.textContent = cap ? cap.textContent : img.alt || "";
      lb.hidden = false;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => lb.classList.add("is-open"));
      lbClose.focus();
    };

    const closeLightbox = () => {
      lb.classList.remove("is-open");
      const finish = () => {
        lb.hidden = true;
        document.body.style.overflow = "";
        if (lastFocus) lastFocus.focus();
      };
      if (reduce) finish();
      else setTimeout(finish, 300);
    };

    photoImgs.forEach((img) => {
      img.addEventListener("click", () => openLightbox(img));
    });
  }

  // Paper abstract modals (native <dialog>)
  document.querySelectorAll("[data-paper-open]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const dlg = document.getElementById(btn.getAttribute("data-paper-open"));
      if (dlg && typeof dlg.showModal === "function") dlg.showModal();
    });
  });

  document.querySelectorAll("dialog.paper-modal").forEach((dlg) => {
    dlg.querySelectorAll("[data-paper-close]").forEach((btn) => {
      btn.addEventListener("click", () => dlg.close());
    });
    // Backdrop click (click on the dialog element itself, outside inner content).
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
  });
})();
