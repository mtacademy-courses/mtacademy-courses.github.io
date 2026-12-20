/** Recovery stays independent of catalog data, campaigns and dialogs. */
(() => {
  "use strict";
  const core = window.MTAcademyCore;
  const site = window.MTAcademySite;
  const language = core.initLanguageSwitching(site.locales, render);
  function render(locale) {
    const config = { ...site, ...site.translations[locale], locale, direction: locale === "ar" ? "rtl" : "ltr" };
    core.saveLocale(locale);
    core.applySiteConfiguration(config);
    core.applyAccessibleLabels(config);
    language.update(locale, config);
  }
  render(core.getInitialLocale(site));
})();
