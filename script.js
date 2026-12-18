(function () {
  "use strict";

  // 1. Dynamic copyright year
  var yearEl = document.getElementById("copyright-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Sticky header scroll shadow
  var header = document.getElementById("site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 3. Mobile navigation menu
  var navToggle = document.getElementById("nav-toggle");
  var mobileMenu = document.getElementById("mobile-menu");
  var iconOpen = document.getElementById("nav-icon-open");
  var iconClose = document.getElementById("nav-icon-close");

  var setMenuState = function (isOpen) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.hidden = !isOpen;
    mobileMenu.classList.toggle("open", isOpen);
    if (iconOpen && iconClose) {
      if (isOpen) {
        iconOpen.setAttribute("hidden", "");
        iconClose.removeAttribute("hidden");
      } else {
        iconOpen.removeAttribute("hidden");
        iconClose.setAttribute("hidden", "");
      }
    }
  };

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", function () {
      var currentlyOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!currentlyOpen);
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuState(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setMenuState(false);
        navToggle.focus();
      }
    });
  }

  // 4. Expandable treatment details
  document.querySelectorAll(".treatment-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("aria-controls");
      var panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;

      var expanded = btn.getAttribute("aria-expanded") === "true";
      var nextState = !expanded;
      btn.setAttribute("aria-expanded", String(nextState));
      panel.hidden = !nextState;

      var label = btn.querySelector("span");
      if (label) {
        label.textContent = nextState ? "Less details" : "More details";
      }
    });
  });

  // 5. Gallery lightbox (supports both Clinical Work & Clinic Infrastructure grids)
  var galleryContainers = Array.prototype.slice.call(document.querySelectorAll("#work-gallery, #clinic-gallery"));
  var lightbox = document.getElementById("gallery-lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxCounter = document.getElementById("lightbox-counter");
  var lightboxClose = document.getElementById("lightbox-close");
  var lightboxPrev = document.getElementById("lightbox-prev");
  var lightboxNext = document.getElementById("lightbox-next");
  var lightboxStage = document.getElementById("lightbox-stage");

  var activePhotos = [];
  var activeIndex = 0;
  var lastFocusedEl = null;

  var renderSlide = function (index) {
    if (!activePhotos.length || !lightboxImg) return;
    activeIndex = (index + activePhotos.length) % activePhotos.length;
    var photo = activePhotos[activeIndex];
    lightboxImg.src = photo.src;
    lightboxImg.alt = photo.alt;
    if (lightboxCaption) lightboxCaption.textContent = photo.caption;
    if (lightboxCounter) lightboxCounter.textContent = (activeIndex + 1) + " / " + activePhotos.length;
  };

  var openLightbox = function (photos, index) {
    if (!lightbox || !photos.length) return;
    activePhotos = photos;
    lastFocusedEl = document.activeElement;
    renderSlide(index);
    lightbox.hidden = false;
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  };

  var closeLightbox = function () {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  };

  if (lightbox && galleryContainers.length) {
    galleryContainers.forEach(function (container) {
      var items = Array.prototype.slice.call(container.querySelectorAll(".gallery-item"));
      var photos = items.map(function (item) {
        var img = item.querySelector("img");
        var titleEl = item.querySelector(".gallery-caption-title");
        var subEl = item.querySelector(".gallery-caption-sub");
        return {
          src: img ? img.getAttribute("src") : "",
          alt: img ? img.getAttribute("alt") : "",
          caption: (titleEl ? titleEl.textContent : "") + (subEl ? " — " + subEl.textContent : "")
        };
      });

      items.forEach(function (item, idx) {
        item.addEventListener("click", function () {
          openLightbox(photos, idx);
        });
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener("click", closeLightbox);
    }
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", function () {
        renderSlide(activeIndex - 1);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", function () {
        renderSlide(activeIndex + 1);
      });
    }

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox || event.target === lightboxStage) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (!lightbox.classList.contains("open")) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") renderSlide(activeIndex - 1);
      if (event.key === "ArrowRight") renderSlide(activeIndex + 1);
    });

    // Touch swipe navigation on mobile
    if (lightboxStage) {
      var touchStartX = 0;
      var touchStartY = 0;
      lightboxStage.addEventListener("touchstart", function (event) {
        if (!event.changedTouches.length) return;
        touchStartX = event.changedTouches[0].clientX;
        touchStartY = event.changedTouches[0].clientY;
      }, { passive: true });

      lightboxStage.addEventListener("touchend", function (event) {
        if (!event.changedTouches.length) return;
        var dx = event.changedTouches[0].clientX - touchStartX;
        var dy = event.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
          renderSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
        }
      }, { passive: true });
    }
  }

  // 6. Subtle scroll reveal (respects reduced motion)
  var revealEls = document.querySelectorAll(".reveal");
  var prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.02, rootMargin: "0px 0px 80px 0px" });

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }
})();
