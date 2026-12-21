(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Dynamic copyright year
  var yearEl = document.getElementById("copyright-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Live Clinic Hours Status in IST (Asia/Kolkata)
  var statusPill = document.getElementById("clinic-status-pill");
  var statusText = document.getElementById("clinic-status-text");
  if (statusPill && statusText) {
    try {
      var now = new Date();
      var istParts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(now);

      var day = "";
      var hour = 0;
      var minute = 0;
      istParts.forEach(function (part) {
        if (part.type === "weekday") day = part.value;
        if (part.type === "hour") hour = parseInt(part.value, 10);
        if (part.type === "minute") minute = parseInt(part.value, 10);
      });

      var mins = hour * 60 + minute;
      var isSunday = day === "Sun";
      var morningOpen = 9 * 60 + 30;
      var morningClose = 13 * 60 + 30;
      var eveningOpen = 16 * 60;
      var eveningClose = 21 * 60;

      statusPill.classList.remove("is-open", "is-break", "is-closed");

      if (mins >= morningOpen && mins < morningClose) {
        statusPill.classList.add("is-open");
        statusText.textContent = "Open Now · Morning Hours until 1:30 PM";
      } else if (!isSunday && mins >= eveningOpen && mins < eveningClose) {
        statusPill.classList.add("is-open");
        statusText.textContent = "Open Now · Evening Hours until 9:00 PM";
      } else if (!isSunday && mins >= morningClose && mins < eveningOpen) {
        statusPill.classList.add("is-break");
        statusText.textContent = "Afternoon Break · Reopens at 4:00 PM";
      } else if (isSunday && mins >= morningClose) {
        statusPill.classList.add("is-break");
        statusText.textContent = "Sunday Evening · Call +91 74330 26490 to Confirm";
      } else {
        statusPill.classList.add("is-closed");
        statusText.textContent = "Closed Now · Opens 9:30 AM";
      }
    } catch (err) {
      // Fallback text already present in HTML
    }
  }

  // 3. Sticky header shadow, scroll progress bar, Back-to-Top, and Scrollspy
  var header = document.getElementById("site-header");
  var progressBar = document.getElementById("scroll-progress");
  var backToTop = document.getElementById("back-to-top");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  var spySections = navLinks.map(function (link) {
    var target = document.querySelector(link.getAttribute("href"));
    return target ? { link: link, section: target } : null;
  }).filter(Boolean);

  var updateScrollUI = function () {
    var scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle("scrolled", scrollY > 12);
    }
    if (progressBar) {
      var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    if (backToTop) {
      backToTop.classList.toggle("visible", scrollY > 520);
    }
    if (spySections.length) {
      var currentLink = spySections[0].link;
      var offset = scrollY + 130;
      spySections.forEach(function (item) {
        if (item.section.offsetTop <= offset) {
          currentLink = item.link;
        }
      });
      navLinks.forEach(function (l) {
        l.classList.toggle("active", l === currentLink);
      });
    }
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  // 4. Mobile navigation menu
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

  // 5. Interactive Category Filters (#treatments & #our-work)
  var setupFilterBar = function (barId, itemSelector) {
    var bar = document.getElementById(barId);
    if (!bar) return;
    var pills = Array.prototype.slice.call(bar.querySelectorAll(".filter-pill"));
    var items = Array.prototype.slice.call(document.querySelectorAll(itemSelector));

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        var filter = pill.getAttribute("data-filter") || "all";
        pills.forEach(function (p) {
          var isSelected = p === pill;
          p.classList.toggle("active", isSelected);
          p.setAttribute("aria-pressed", String(isSelected));
        });

        var visibleOrder = 0;
        items.forEach(function (item) {
          var cats = (item.getAttribute("data-category") || "").split(/\s+/);
          var match = filter === "all" || cats.indexOf(filter) !== -1;
          item.classList.toggle("is-filtered-out", !match);
          item.classList.remove("is-filtering-in");
          if (match) {
            item.classList.add("is-visible");
            if (!prefersReducedMotion) {
              void item.offsetWidth; // trigger fresh pop-in animation
              item.style.animationDelay = Math.min(visibleOrder * 35, 210) + "ms";
              item.classList.add("is-filtering-in");
            }
            visibleOrder += 1;
          }
        });
      });
    });
  };

  setupFilterBar("treatment-filters", "#treatments-grid .treatment-card");
  setupFilterBar("work-filters", "#work-gallery .gallery-item");

  // 6. Expandable treatment details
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

  // 7. Gallery lightbox (supports filtered Clinical Work & Clinic Infrastructure grids)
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

  var renderSlide = function (index, animate) {
    if (!activePhotos.length || !lightboxImg) return;
    activeIndex = (index + activePhotos.length) % activePhotos.length;
    var photo = activePhotos[activeIndex];
    if (animate && !prefersReducedMotion) {
      lightboxImg.classList.remove("is-switching");
      void lightboxImg.offsetWidth;
      lightboxImg.classList.add("is-switching");
    }
    lightboxImg.src = photo.src;
    lightboxImg.alt = photo.alt;
    if (lightboxCaption) lightboxCaption.textContent = photo.caption;
    if (lightboxCounter) lightboxCounter.textContent = (activeIndex + 1) + " / " + activePhotos.length;
  };

  var openLightbox = function (photos, index) {
    if (!lightbox || !photos.length) return;
    activePhotos = photos;
    lastFocusedEl = document.activeElement;
    renderSlide(index, false);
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
      items.forEach(function (item) {
        item.addEventListener("click", function () {
          var visibleItems = items.filter(function (el) {
            return !el.classList.contains("is-filtered-out");
          });
          var photos = visibleItems.map(function (el) {
            var img = el.querySelector("img");
            var titleEl = el.querySelector(".gallery-caption-title");
            var subEl = el.querySelector(".gallery-caption-sub");
            return {
              src: img ? img.getAttribute("src") : "",
              alt: img ? img.getAttribute("alt") : "",
              caption: (titleEl ? titleEl.textContent : "") + (subEl ? " — " + subEl.textContent : "")
            };
          });
          var clickedIndex = Math.max(0, visibleItems.indexOf(item));
          openLightbox(photos, clickedIndex);
        });
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener("click", closeLightbox);
    }
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", function () {
        renderSlide(activeIndex - 1, true);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", function () {
        renderSlide(activeIndex + 1, true);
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
      if (event.key === "ArrowLeft") renderSlide(activeIndex - 1, true);
      if (event.key === "ArrowRight") renderSlide(activeIndex + 1, true);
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
          renderSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1, true);
        }
      }, { passive: true });
    }
  }

  // 8. Staggered scroll reveals & rating count-up (respects reduced motion)
  var revealEls = document.querySelectorAll(".reveal");
  if (!prefersReducedMotion) {
    document.querySelectorAll(".treatments-grid, .specialties-grid, .gallery-grid, .reviews-grid").forEach(function (grid) {
      var cards = grid.querySelectorAll(".reveal");
      cards.forEach(function (card, idx) {
        card.style.transitionDelay = ((idx % 3) * 65) + "ms";
      });
    });
  }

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

  // Subtle count-up for Google rating summary when scrolled into view
  var summaryEl = document.getElementById("reviews-summary");
  var scoreEl = document.getElementById("reviews-score-num");
  var countEl = document.getElementById("reviews-count-num");
  if (summaryEl && scoreEl && countEl && !prefersReducedMotion && "IntersectionObserver" in window) {
    var countObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        obs.unobserve(entry.target);
        var duration = 700;
        var start = performance.now();
        var step = function (now) {
          var progress = Math.min(1, (now - start) / duration);
          var eased = 1 - Math.pow(1 - progress, 3);
          scoreEl.textContent = (5.0 * eased).toFixed(1);
          countEl.textContent = String(Math.round(105 * eased));
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            scoreEl.textContent = "5.0";
            countEl.textContent = "105";
          }
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.25 });
    countObserver.observe(summaryEl);
  }
})();
