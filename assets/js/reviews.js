/** Responsive review thumbnails, enlarged originals and gallery controls. */
(() => {
  "use strict";
  const { textValue, getByPath, safeMediaSource, createElement, motionDuration,
    lockPageScroll, unlockPageScroll, isNonEmptyArray } = window.MTAcademyCore;
  const initReviewsCarousel = (initialConfig) => {
    const track = document.querySelector("[data-reviews-track]");
    const previousButton = document.querySelector("[data-reviews-previous]");
    const nextButton = document.querySelector("[data-reviews-next]");
    const status = document.querySelector("[data-reviews-status]");
    const controls = previousButton && previousButton.closest(".reviews-controls");
    const lightbox = document.querySelector("#review-lightbox");
    const lightboxClose = document.querySelector("#review-lightbox-close");
    const lightboxImage = document.querySelector("#review-lightbox-image");
    const lightboxError = document.querySelector("#review-lightbox-error");
    const lightboxTitle = document.querySelector("#review-lightbox-title");
    if (!track || !(previousButton instanceof HTMLButtonElement) || !(nextButton instanceof HTMLButtonElement)) {
      return { update: () => {} };
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let config = initialConfig;
    let images = [];
    let pageSize = 1;
    let pageIndex = 0;
    let animationTimer = 0;
    let leaveTimer = 0;
    let isTransitioning = false;
    let queuedDirection = 0;
    let lightboxCloseTimer = 0;
    let activeLightboxIndex = -1;
    let lightboxTrigger = null;
    let touchStart = null;
    let suppressOpenUntil = 0;

    const getPageSize = () => {
      if (window.matchMedia("(min-width: 56rem)").matches) return 3;
      if (window.matchMedia("(min-width: 42rem)").matches) return 2;
      return 1;
    };

    const localizedLabel = (key, fallback) => textValue(
      getByPath(config, `reviewsSection.${key}`)
    ) || fallback;

    const isRtl = () => textValue(config.direction || config.dir).toLowerCase() === "rtl";
    const isArabic = () => textValue(config.locale).toLowerCase().startsWith("ar");
    const fallbackLabel = (arabic, english) => isArabic() ? arabic : english;

    const fullSourceFor = (imageData) => safeMediaSource(
      typeof imageData === "string" ? imageData : imageData && imageData.src
    );

    const thumbnailSourceFor = (imageData) => {
      const configured = imageData && typeof imageData === "object"
        ? safeMediaSource(imageData.thumbnail || imageData.thumbnailSrc || imageData.preview)
        : "";
      if (configured) return configured;
      const fullSource = fullSourceFor(imageData);
      return safeMediaSource(fullSource.replace(
        /\/reviews\/([^/?#]+)\.png(?=([?#]|$))/i,
        "/reviews/thumbs/$1.jpg"
      ));
    };

    const reviewAlt = (imageIndex) => `${localizedLabel("imageAltPrefix", "Student review image")} ${imageIndex + 1}`;

    const updateLightboxCopy = () => {
      if (!(lightboxClose instanceof HTMLButtonElement)) return;
      lightboxClose.setAttribute("aria-label", fallbackLabel("إغلاق صورة التقييم", "Close enlarged review"));
      if (lightboxError) {
        lightboxError.textContent = fallbackLabel("تعذر تحميل صورة التقييم.", "The review image could not be loaded.");
      }
      if (activeLightboxIndex >= 0 && lightboxTitle) {
        lightboxTitle.textContent = fallbackLabel(
          `صورة تقييم مكبرة رقم ${activeLightboxIndex + 1}`,
          `Enlarged review image ${activeLightboxIndex + 1}`
        );
      }
      if (activeLightboxIndex >= 0 && lightboxImage instanceof HTMLImageElement) {
        lightboxImage.alt = reviewAlt(activeLightboxIndex);
      }
    };

    const canUseLightbox = lightbox instanceof HTMLDialogElement
      && lightboxClose instanceof HTMLButtonElement
      && lightboxImage instanceof HTMLImageElement
      && lightboxError instanceof HTMLElement;

    const finishLightboxClose = () => {
      lightboxCloseTimer = 0;
      if (!canUseLightbox || !lightbox.open) return;
      if (typeof lightbox.close === "function") lightbox.close();
      else {
        lightbox.removeAttribute("open");
        lightbox.dispatchEvent(new Event("close"));
      }
    };

    const closeLightbox = (immediate = reducedMotion.matches) => {
      if (!canUseLightbox || !lightbox.open) return;
      lightbox.inert = true;
      lightbox.classList.remove("is-visible");
      lightbox.classList.add("is-closing");
      if (lightboxCloseTimer) window.clearTimeout(lightboxCloseTimer);
      if (immediate) finishLightboxClose();
      else lightboxCloseTimer = window.setTimeout(finishLightboxClose, motionDuration());
    };

    const openLightbox = (imageIndex, trigger) => {
      if (!canUseLightbox || !images[imageIndex]) return;
      const source = fullSourceFor(images[imageIndex]);
      if (!source) return;
      if (lightboxCloseTimer) window.clearTimeout(lightboxCloseTimer);
      lightboxCloseTimer = 0;
      activeLightboxIndex = imageIndex;
      lightboxTrigger = trigger instanceof HTMLElement ? trigger : null;
      lightboxImage.hidden = false;
      lightboxError.hidden = true;
      lightboxImage.alt = reviewAlt(imageIndex);
      lightboxImage.src = source;
      updateLightboxCopy();
      if (!lightbox.open) {
        try {
          lightbox.showModal();
        } catch {
          lightbox.setAttribute("open", "");
        }
      }
      lightbox.inert = false;
      lightbox.classList.remove("is-closing");
      document.body.classList.add("review-lightbox-open");
      lockPageScroll("review-lightbox");
      void lightbox.offsetHeight;
      window.requestAnimationFrame(() => {
        lightbox.classList.add("is-visible");
        lightboxClose.focus();
      });
    };

    if (canUseLightbox) {
      lightboxImage.addEventListener("load", () => {
        lightboxImage.hidden = false;
        lightboxError.hidden = true;
      });
      lightboxImage.addEventListener("error", () => {
        lightboxImage.hidden = true;
        lightboxError.hidden = false;
      });
      lightboxClose.addEventListener("click", () => closeLightbox());
      lightbox.addEventListener("cancel", (event) => {
        event.preventDefault();
        closeLightbox();
      });
      lightbox.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          closeLightbox();
          return;
        }
        if (event.key === "Tab") {
          event.preventDefault();
          const targets = [...lightbox.querySelectorAll('button, [tabindex="0"]')];
          const index = targets.indexOf(document.activeElement);
          const step = event.shiftKey ? -1 : 1;
          targets[(index + step + targets.length) % targets.length].focus();
        }
      });
      lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) closeLightbox();
      });
      lightbox.addEventListener("close", () => {
        lightbox.inert = false;
        lightbox.classList.remove("is-visible", "is-closing");
        document.body.classList.remove("review-lightbox-open");
        unlockPageScroll("review-lightbox");
        lightboxImage.removeAttribute("src");
        const fallbackTrigger = track.querySelector(`[data-review-index="${activeLightboxIndex}"]`);
        const restoreTarget = lightboxTrigger && lightboxTrigger.isConnected ? lightboxTrigger : fallbackTrigger;
        if (restoreTarget instanceof HTMLElement) restoreTarget.focus();
        activeLightboxIndex = -1;
        lightboxTrigger = null;
      });
    }

    const render = (navigationDirection = 0) => {
      const totalPages = Math.max(1, Math.ceil(images.length / pageSize));
      pageIndex = Math.min(Math.max(0, pageIndex), totalPages - 1);
      const startIndex = pageIndex * pageSize;
      const visibleImages = Array.from(
        { length: Math.min(pageSize, images.length) },
        (_, offset) => {
          const imageIndex = (startIndex + offset) % images.length;
          return { imageData: images[imageIndex], imageIndex };
        }
      );
      const fragment = document.createDocumentFragment();
      const altPrefix = localizedLabel("imageAltPrefix", "Student review image");
      const enlargeLabel = fallbackLabel("تكبير", "Enlarge");
      const loadError = fallbackLabel("تعذر تحميل معاينة التقييم. يمكنك محاولة فتح الصورة المكبرة.", "The review preview could not be loaded. You can still try the enlarged image.");

      visibleImages.forEach(({ imageData, imageIndex }) => {
        const fullSource = fullSourceFor(imageData);
        const thumbnailSource = thumbnailSourceFor(imageData);
        if (!fullSource || !thumbnailSource) return;

        const slide = createElement("figure", "review-slide");
        const openButton = createElement("button", "review-slide__open");
        openButton.type = "button";
        openButton.dataset.reviewIndex = String(imageIndex);
        openButton.setAttribute("aria-label", fallbackLabel(
          `تكبير صورة التقييم رقم ${imageIndex + 1}`,
          `Enlarge review image ${imageIndex + 1}`
        ));
        const image = createElement("img", "review-slide__image");
        image.src = thumbnailSource;
        image.alt = `${altPrefix} ${imageIndex + 1}`;
        image.loading = "lazy";
        image.decoding = "async";
        if (imageData && typeof imageData === "object") {
          const width = Number(imageData.width);
          const height = Number(imageData.height);
          if (Number.isFinite(width) && width > 0) image.width = Math.round(width);
          if (Number.isFinite(height) && height > 0) image.height = Math.round(height);
        }
        const error = createElement("p", "review-slide__error", loadError);
        error.hidden = true;
        const zoom = createElement("span", "review-slide__zoom");
        const zoomIcon = createElement("span", "review-slide__zoom-icon", "⛶");
        zoomIcon.setAttribute("aria-hidden", "true");
        zoom.append(zoomIcon, createElement("span", "review-slide__zoom-label", enlargeLabel));
        image.addEventListener("error", () => {
          image.hidden = true;
          error.hidden = false;
          slide.classList.add("has-error");
        });
        openButton.addEventListener("click", () => {
          if (performance.now() < suppressOpenUntil) return;
          openLightbox(imageIndex, openButton);
        });
        openButton.append(image, error, zoom);
        slide.append(openButton);
        fragment.append(slide);
      });

      track.replaceChildren(fragment);
      track.hidden = track.childElementCount === 0;
      if (controls) controls.hidden = images.length <= pageSize;

      previousButton.textContent = isRtl() ? "→" : "←";
      nextButton.textContent = isRtl() ? "←" : "→";
      previousButton.setAttribute("aria-label", localizedLabel("previousLabel", "Previous reviews"));
      nextButton.setAttribute("aria-label", localizedLabel("nextLabel", "Next reviews"));

      if (status) {
        status.textContent = localizedLabel("pageTemplate", "{current} / {total}")
          .replaceAll("{current}", String(pageIndex + 1))
          .replaceAll("{total}", String(totalPages));
        status.setAttribute("dir", "ltr");
        status.setAttribute("aria-label", fallbackLabel(
          `الصفحة ${pageIndex + 1} من ${totalPages}`,
          `Page ${pageIndex + 1} of ${totalPages}`
        ));
      }

      if (animationTimer) window.clearTimeout(animationTimer);
      track.classList.remove("is-entering", "is-leaving");
      if (navigationDirection && !reducedMotion.matches) {
        const physicalDirection = navigationDirection * (isRtl() ? -1 : 1);
        track.style.setProperty("--review-enter-x", `${physicalDirection * 0.8}rem`);
        void track.offsetHeight;
        track.classList.add("is-entering");
        animationTimer = window.setTimeout(() => {
          track.classList.remove("is-entering");
          animationTimer = 0;
          isTransitioning = false;
          track.removeAttribute("aria-busy");
          if (queuedDirection) {
            const nextDirection = queuedDirection;
            queuedDirection = 0;
            navigate(nextDirection);
          }
        }, motionDuration() + 16);
      }
    };

    const clearReviewTransition = () => {
      if (animationTimer) window.clearTimeout(animationTimer);
      if (leaveTimer) window.clearTimeout(leaveTimer);
      animationTimer = 0;
      leaveTimer = 0;
      isTransitioning = false;
      queuedDirection = 0;
      track.classList.remove("is-entering", "is-leaving");
      track.removeAttribute("aria-busy");
    };

    const update = (nextConfig) => {
      clearReviewTransition();
      const firstVisibleIndex = pageIndex * pageSize;
      config = nextConfig || config;
      const gallery = config.reviewsGallery && typeof config.reviewsGallery === "object"
        ? config.reviewsGallery
        : {};
      images = Array.isArray(gallery.images) ? gallery.images : [];
      pageSize = getPageSize();
      pageIndex = Math.floor(firstVisibleIndex / pageSize);
      render();
      updateLightboxCopy();
    };

    const navigate = (direction) => {
      const totalPages = Math.max(1, Math.ceil(images.length / pageSize));
      if (totalPages <= 1) return;
      if (reducedMotion.matches) {
        pageIndex = (pageIndex + direction + totalPages) % totalPages;
        render();
        return;
      }
      if (isTransitioning) {
        queuedDirection = Math.max(-totalPages, Math.min(totalPages, queuedDirection + direction));
        return;
      }

      isTransitioning = true;
      track.setAttribute("aria-busy", "true");
      const visualDirection = Math.sign(direction) || 1;
      const physicalDirection = visualDirection * (isRtl() ? -1 : 1);
      track.style.setProperty("--review-exit-x", `${physicalDirection * -0.8}rem`);
      track.classList.add("is-leaving");
      leaveTimer = window.setTimeout(() => {
        leaveTimer = 0;
        pageIndex = (pageIndex + direction + totalPages) % totalPages;
        render(visualDirection);
      }, motionDuration('micro') + 16);
    };

    previousButton.addEventListener("click", () => navigate(-1));
    nextButton.addEventListener("click", () => navigate(1));

    track.addEventListener("touchstart", (event) => {
      const touch = event.changedTouches[0];
      touchStart = touch ? { x: touch.clientX, y: touch.clientY } : null;
    }, { passive: true });

    track.addEventListener("touchend", (event) => {
      if (!touchStart) return;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const deltaX = touch.clientX - touchStart.x;
      const deltaY = touch.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(deltaX) < 45 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
      suppressOpenUntil = performance.now() + 450;
      const direction = isRtl() ? (deltaX > 0 ? 1 : -1) : (deltaX < 0 ? 1 : -1);
      navigate(direction);
    }, { passive: true });

    let resizeScheduled = false;
    window.addEventListener("resize", () => {
      if (resizeScheduled) return;
      resizeScheduled = true;
      window.requestAnimationFrame(() => {
        resizeScheduled = false;
        const nextPageSize = getPageSize();
        if (nextPageSize === pageSize) return;
        clearReviewTransition();
        const firstVisibleIndex = pageIndex * pageSize;
        pageSize = nextPageSize;
        pageIndex = Math.floor(firstVisibleIndex / pageSize);
        render();
      });
    }, { passive: true });

    update(initialConfig);
    return { update };
  };

  window.MTAcademyReviews = Object.freeze({ init: initReviewsCarousel });
})();
