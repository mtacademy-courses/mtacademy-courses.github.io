/** Homepage discovery content shared by all three offerings. No promotions are defined here. */
(() => {
  "use strict";
  const backend = window.MTAcademyBackend;
  window.MTAcademyPaths = window.MTAcademyCore.deepFreeze({
    offerings: [
      { id: 'udemy', href: '#courses' },
      { id: 'kids', href: '/kids-coding-bootcamp/', image: {"src":"/assets/images/kids/brand/kids-coding-bootcamp-box.webp","width":1254,"height":1254} },
      { id: backend.id, href: backend.path, image: backend.visual }
    ],
    translations: {
  "ar": {
    "udemySummary": "كورسات مسجّلة بالعربي على وقتك.",
    "kidsShortTitle": "برمجة الأطفال",
    "kidsSummary": "تدريب مباشر من 6 لـ 18 سنة.",
    "backendSummary": "تدريب مباشر للمبتدئين مع Java وSpring Boot.",
    "backendCta": "اكتشف الدبلومة",
    "udemyTitle": "كورسات Udemy",
    "udemyCta": "تصفّح الكورسات",
    "kidsCta": "شوف المستويات"
  },
  "en": {
    "udemySummary": "Self-paced video courses in Arabic.",
    "kidsShortTitle": "Kids Coding Bootcamp",
    "kidsSummary": "Live classes for ages 6–18.",
    "backendSummary": "Live Java and Spring Boot training for beginners.",
    "backendCta": "Explore the diploma",
    "udemyTitle": "Udemy courses",
    "udemyCta": "Browse courses",
    "kidsCta": "Explore levels"
  }
}
  });
})();
