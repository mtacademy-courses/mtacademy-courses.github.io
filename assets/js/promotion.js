/** Udemy campaign state, deadlines and the visitor-opened details dialog. */
(() => {
  "use strict";
  const { textValue, motionDuration, lockPageScroll, unlockPageScroll } = window.MTAcademyCore;
  const COURSE_HASH_KEY = "course";
  const parsePromotionTimestamp = (value) => {
    const timestamp = textValue(value);
    if (!timestamp || !/(?:z|[+-]\d{2}:\d{2})$/i.test(timestamp)) return Number.NaN;
    return Date.parse(timestamp);
  };

  const getPromotionState = (promotion, now = Date.now()) => {
    const config = promotion && typeof promotion === "object" ? promotion : {};
    const nowTimestamp = Number(now);
    const startTimestamp = parsePromotionTimestamp(config.startsAt);
    const endTimestamp = parsePromotionTimestamp(config.endsAt);
    const discountPercent = Number(config.discountPercent);
    const baseState = {
      state: "invalid",
      startTimestamp,
      endTimestamp,
      nowTimestamp,
      remainingMilliseconds: 0,
      millisecondsUntilStart: 0,
      millisecondsUntilEnd: 0,
      discountPercent,
    };

    if (config.enabled !== true) return { ...baseState, state: "disabled" };
    if (!Number.isFinite(nowTimestamp)
      || !Number.isFinite(startTimestamp)
      || !Number.isFinite(endTimestamp)
      || endTimestamp <= startTimestamp
      || !Number.isFinite(discountPercent)
      || discountPercent <= 0 || discountPercent > 100) {
      return baseState;
    }

    if (nowTimestamp < startTimestamp) {
      const millisecondsUntilStart = startTimestamp - nowTimestamp;
      return {
        ...baseState,
        state: "upcoming",
        remainingMilliseconds: millisecondsUntilStart,
        millisecondsUntilStart,
        millisecondsUntilEnd: endTimestamp - nowTimestamp,
      };
    }

    if (nowTimestamp >= endTimestamp) return { ...baseState, state: "expired" };

    const millisecondsUntilEnd = endTimestamp - nowTimestamp;
    return {
      ...baseState,
      state: "active",
      remainingMilliseconds: millisecondsUntilEnd,
      millisecondsUntilEnd,
    };
  };

  const initPromotion = (initialConfig) => {
    const root = document.documentElement;
    const panel = document.querySelector("[data-promotion]");
    const flag = document.querySelector("[data-promotion-flag]");
    const dialog = document.querySelector("#promotion-dialog");
    const dialogClose = document.querySelector("#promotion-dialog-close");
    const dialogCta = document.querySelector("#promotion-dialog-cta");
    const status = document.querySelector("[data-promotion-status]");
    const countdowns = [...document.querySelectorAll("[data-promotion-countdown]")];
    const discounts = [...document.querySelectorAll("[data-promotion-discount]")];
    const values = Object.fromEntries(["days", "hours", "minutes", "seconds"].map((unit) => [
      unit,
      [...document.querySelectorAll(`[data-countdown-value="${unit}"]`)],
    ]));

    if (!panel
      || !(flag instanceof HTMLButtonElement)
      || !(dialog instanceof HTMLDialogElement)
      || !(dialogClose instanceof HTMLButtonElement)
      || !(dialogCta instanceof HTMLAnchorElement)
      || !countdowns.length
      || Object.values(values).some((elements) => !elements.length)) {
      root.removeAttribute("data-promotion-active");
      if (panel) panel.hidden = true;
      if (flag instanceof HTMLElement) flag.hidden = true;
      if (dialog instanceof HTMLElement) dialog.hidden = true;
      return { update: () => {} };
    }

    const MAX_TIMEOUT_DELAY = 2147483647;
    const SECOND = 1000;
    const MINUTE = 60 * SECOND;
    const HOUR = 60 * MINUTE;
    const DAY = 24 * HOUR;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dialogs = [...document.querySelectorAll("dialog")];
    const memorySeenCampaigns = new Set();
    let promotion = {};
    let promotionState = getPromotionState(promotion);
    let intervalId = null;
    let boundaryTimeoutId = null;
    let autoOpenTimeoutId = null;
    let closeTimeoutId = null;
    let openFrameId = null;
    let isActive = false;
    let autoOpenAttemptedId = "";
    let focusReturnTarget = null;
    let restoreFocusAfterClose = true;
    let numberFormatter = new Intl.NumberFormat("en", {
      minimumIntegerDigits: 2,
      useGrouping: false,
    });

    const clearIntervalTimer = () => {
      if (intervalId === null) return;
      window.clearInterval(intervalId);
      intervalId = null;
    };

    const clearBoundaryTimer = () => {
      if (boundaryTimeoutId === null) return;
      window.clearTimeout(boundaryTimeoutId);
      boundaryTimeoutId = null;
    };

    const clearAutoOpenTimer = () => {
      if (autoOpenTimeoutId === null) return;
      window.clearTimeout(autoOpenTimeoutId);
      autoOpenTimeoutId = null;
    };

    const clearDialogTimers = () => {
      if (closeTimeoutId !== null) window.clearTimeout(closeTimeoutId);
      if (openFrameId !== null) window.cancelAnimationFrame(openFrameId);
      closeTimeoutId = null;
      openFrameId = null;
    };

    const removePromotionBadges = () => {
      document.querySelectorAll("[data-promotion-course-badge]").forEach((badge) => {
        const container = badge.parentElement;
        badge.remove();
        if (container
          && (container.classList.contains("course-card__badges")
            || container.classList.contains("dialog-course__eyebrow"))
          && !container.childElementCount) {
          container.remove();
        }
      });
    };

    const formatValue = (value) => {
      try {
        return numberFormatter.format(value);
      } catch {
        return String(value).padStart(2, "0");
      }
    };

    const renderRemainingTime = (remainingMilliseconds) => {
      const totalSeconds = Math.max(1, Math.ceil(remainingMilliseconds / SECOND));
      const remaining = {
        days: Math.floor(totalSeconds / (DAY / SECOND)),
        hours: Math.floor((totalSeconds % (DAY / SECOND)) / (HOUR / SECOND)),
        minutes: Math.floor((totalSeconds % (HOUR / SECOND)) / (MINUTE / SECOND)),
        seconds: totalSeconds % (MINUTE / SECOND),
      };

      Object.entries(remaining).forEach(([unit, value]) => {
        values[unit].forEach((element) => {
          element.textContent = formatValue(value);
        });
      });
    };

    const clearCountdowns = () => {
      Object.values(values).flat().forEach((element) => {
        element.textContent = "";
      });
      countdowns.forEach((countdown) => countdown.removeAttribute("datetime"));
    };

    const sessionKey = () => {
      const id = textValue(promotion.id);
      return id ? `mt-academy-promotion-${id}-seen` : "";
    };

    const wasSeenThisSession = () => {
      const key = sessionKey();
      if (!key) return true;
      if (memorySeenCampaigns.has(key)) return true;
      try {
        return window.sessionStorage.getItem(key) === "true";
      } catch {
        return false;
      }
    };

    const markSeenThisSession = () => {
      const key = sessionKey();
      if (!key) return;
      memorySeenCampaigns.add(key);
      clearAutoOpenTimer();
      try {
        window.sessionStorage.setItem(key, "true");
      } catch {
        // The in-memory marker still prevents another automatic opening on this page.
      }
    };

    const anotherDialogIsOpen = () => dialogs.some((candidate) => candidate !== dialog && candidate.open);
    const mobileNavigationIsOpen = () => document.body.classList.contains("mobile-nav-open")
      || document.querySelector("#mobile-menu-toggle")?.getAttribute("aria-expanded") === "true";
    const focusableSelector = "a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])";

    const finishDialogClose = () => {
      closeTimeoutId = null;
      if (dialog.open) dialog.close();
    };

    const closePopup = (immediate = reducedMotion.matches, restoreFocus = true) => {
      if (!dialog.open) return;
      restoreFocusAfterClose = restoreFocus;
      dialog.inert = true;
      dialog.classList.remove("is-visible");
      dialog.classList.add("is-closing");
      if (closeTimeoutId !== null) window.clearTimeout(closeTimeoutId);
      closeTimeoutId = null;
      if (immediate) finishDialogClose();
      else closeTimeoutId = window.setTimeout(finishDialogClose, motionDuration());
    };

    const openPopup = (trigger = null, automatic = false) => {
      const current = getPromotionState(promotion);
      if (current.state !== "active" || anotherDialogIsOpen() || mobileNavigationIsOpen()) return false;
      clearDialogTimers();
      focusReturnTarget = trigger instanceof HTMLElement
        ? trigger
        : (document.activeElement instanceof HTMLElement && document.activeElement !== document.body
          ? document.activeElement
          : null);
      restoreFocusAfterClose = true;
      dialog.hidden = false;
      dialog.inert = false;
      dialog.removeAttribute("aria-hidden");
      try {
        dialog.showModal();
      } catch {
        return false;
      }
      markSeenThisSession();
      document.body.classList.add("promotion-dialog-open");
      lockPageScroll("promotion-dialog");
      void dialog.offsetHeight;
      openFrameId = window.requestAnimationFrame(() => {
        openFrameId = null;
        if (!dialog.open || !isActive) return;
        dialog.classList.add("is-visible");
        if (!automatic || document.activeElement === document.body) dialogClose.focus({ preventScroll: true });
      });
      return true;
    };

    const scheduleAutomaticOpen = () => {
      const id = textValue(promotion.id);
      const delay = Number(promotion.autoOpenDelay);
      if (!id
        || autoOpenTimeoutId !== null
        || autoOpenAttemptedId === id
        || wasSeenThisSession()
        || !Number.isFinite(delay)
        || delay < 0) return;

      autoOpenTimeoutId = window.setTimeout(() => {
        autoOpenTimeoutId = null;
        if (document.hidden || location.hash !== "#courses") return;
        autoOpenAttemptedId = id;
        if (promotionState.state === "active") openPopup(null, true);
      }, delay);
    };

    const publishStateChange = (previousState) => {
      if (previousState === promotionState.state) return;
      document.dispatchEvent(new CustomEvent("mt:promotion-statechange", {
        detail: { previousState, state: promotionState.state },
      }));
    };

    const scheduleBoundary = () => {
      clearBoundaryTimer();
      const delay = promotionState.state === "upcoming"
        ? promotionState.millisecondsUntilStart
        : promotionState.millisecondsUntilEnd;
      if (!Number.isFinite(delay) || delay <= 0) return;
      boundaryTimeoutId = window.setTimeout(() => {
        boundaryTimeoutId = null;
        reconcilePromotionState();
      }, Math.min(delay, MAX_TIMEOUT_DELAY));
    };

    const updateCountdown = () => {
      const current = getPromotionState(promotion);
      if (current.state !== "active") {
        reconcilePromotionState();
        return;
      }
      promotionState = current;
      renderRemainingTime(current.remainingMilliseconds);
    };

    const startInterval = () => {
      if (intervalId !== null) return;
      intervalId = window.setInterval(updateCountdown, SECOND);
    };

    const showActivePromotion = () => {
      isActive = true;
      root.dataset.promotionActive = "true";
      panel.hidden = false;
      flag.hidden = false;
      dialog.hidden = false;
      if (!dialog.open) dialog.inert = false;
      dialog.removeAttribute("aria-hidden");
      countdowns.forEach((countdown) => {
        countdown.setAttribute("datetime", textValue(promotion.endsAt));
      });
      renderRemainingTime(promotionState.remainingMilliseconds);
      startInterval();
      scheduleBoundary();

    };

    const hidePromotion = (announceExpiration = false) => {
      const wasActive = isActive;
      isActive = false;
      clearIntervalTimer();
      clearBoundaryTimer();
      clearAutoOpenTimer();
      const moveFocus = dialog.open || document.activeElement === flag;
      if (dialog.open) closePopup(true, false);
      if (moveFocus) document.getElementById("course-search")?.focus({preventScroll:true});
      clearDialogTimers();
      panel.hidden = true;
      flag.hidden = true;
      dialog.hidden = true;
      dialog.inert = true;
      dialog.setAttribute("aria-hidden", "true");
      root.removeAttribute("data-promotion-active");
      removePromotionBadges();
      clearCountdowns();

      if (status && announceExpiration && wasActive) {
        status.textContent = textValue(promotion.expirationMessage);
      }
    };

    function reconcilePromotionState() {
      const previousState = promotionState.state;
      promotionState = getPromotionState(promotion);

      if (promotionState.state === "active") {
        if (status && previousState !== "upcoming") status.textContent = "";
        showActivePromotion();
        if (status && previousState === "upcoming") {
          status.textContent = textValue(promotion.activationMessage);
        }
      } else {
        hidePromotion(promotionState.state === "expired");
        if (promotionState.state === "upcoming") scheduleBoundary();
      }

      publishStateChange(previousState);
    }

    const update = (siteConfig) => {
      const nextPromotion = siteConfig.promotion && typeof siteConfig.promotion === "object"
        ? siteConfig.promotion
        : {};
      const previousId = textValue(promotion.id);
      promotion = nextPromotion;
      const locale = textValue(siteConfig.locale || siteConfig.language || "en");
      const discountPercent = Number(promotion.discountPercent);

      try {
        numberFormatter = new Intl.NumberFormat(locale, {
          minimumIntegerDigits: 2,
          useGrouping: false,
        });
      } catch {
        numberFormatter = new Intl.NumberFormat("en", {
          minimumIntegerDigits: 2,
          useGrouping: false,
        });
      }

      discounts.forEach((element) => {
        element.textContent = Number.isFinite(discountPercent) ? `${discountPercent}%` : "";
      });
      dialogClose.setAttribute("aria-label", textValue(promotion.closeLabel));


      if (previousId && previousId !== textValue(promotion.id)) {
        autoOpenAttemptedId = "";
        clearAutoOpenTimer();
        if (dialog.open) closePopup(true, false);
      }

      reconcilePromotionState();
    };

    // Automatic behavior is opt-in and requires a deliberate catalog visit.
    document.querySelector('[data-path-href="udemy"]')?.addEventListener("click", () => {
      if (promotion.openOnCatalogIntent === true && isActive) scheduleAutomaticOpen();
    });
    document.querySelector(".catalog-controls")?.addEventListener("focusin", clearAutoOpenTimer);
    flag.addEventListener("click", () => openPopup(flag, false));
    dialogClose.addEventListener("click", () => closePopup());
    dialogCta.addEventListener("click", () => closePopup(true, false));
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closePopup();
    });
    dialog.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusable = [...dialog.querySelectorAll(focusableSelector)]
        .filter((element) => element instanceof HTMLElement && !element.hidden && !element.inert);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (!focusable.includes(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      const inside = event.clientX >= bounds.left
        && event.clientX <= bounds.right
        && event.clientY >= bounds.top
        && event.clientY <= bounds.bottom;
      if (!inside) closePopup();
    });
    dialog.addEventListener("close", () => {
      clearDialogTimers();
      dialog.classList.remove("is-visible", "is-closing");
      document.body.classList.remove("promotion-dialog-open");
      unlockPageScroll("promotion-dialog");
      dialog.hidden = !isActive;
      dialog.inert = !isActive;
      if (isActive) dialog.removeAttribute("aria-hidden");
      else dialog.setAttribute("aria-hidden", "true");
      if (restoreFocusAfterClose && focusReturnTarget && focusReturnTarget.isConnected && !focusReturnTarget.hidden) {
        focusReturnTarget.focus({ preventScroll: true });
      }
      focusReturnTarget = null;
      restoreFocusAfterClose = true;
    });

    const reconcileWhenAvailable = () => {
      if (!document.hidden) reconcilePromotionState();
    };
    const closeForCourseNavigation = () => {
      if (!dialog.open) return;
      const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      if (params.has(COURSE_HASH_KEY)) closePopup(true, false);
    };

    document.addEventListener("visibilitychange", reconcileWhenAvailable);
    window.addEventListener("pageshow", reconcileWhenAvailable);
    window.addEventListener("focus", reconcileWhenAvailable);
    window.addEventListener("hashchange", closeForCourseNavigation);
    window.addEventListener("popstate", closeForCourseNavigation);

    update(initialConfig);
    return { update, getState: () => ({ ...promotionState }) };
  };

  window.MTAcademyPromotion = Object.freeze({ getState: getPromotionState, init: initPromotion });
})();
