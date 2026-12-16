'use strict';

// Each icon gets one short drawing pass as it enters a touch viewport.
// Without IntersectionObserver or motion support, the original paths stay visible.
window.setupClinicMotion = (() => {
  const handheld = matchMedia('(max-width: 760px), (pointer: coarse)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let observer;

  function setup() {
    observer?.disconnect();
    observer = null;
    const services = document.querySelectorAll('#services .service');
    for (const service of services) service.classList.remove('draw-service');
    if (!handheld.matches || reduced.matches || !movementOK() || !window.IntersectionObserver) return;

    observer = new IntersectionObserver((entries, current) => {
      if (current !== observer) return;
      for (const {target, isIntersecting, intersectionRatio} of entries) {
        if (!isIntersecting || intersectionRatio < .14) continue;
        current.unobserve(target);
        // Keep SVG units intact for the existing mouse hover drawing on hybrid devices.
        for (const path of target.querySelectorAll('.anatomy path')) {
          path.style.setProperty('--ink-length', Math.ceil(path.getTotalLength()) + 1);
        }
        target.classList.add('draw-service');
      }
    }, {threshold: .14});
    for (const service of services) observer.observe(service);
  }

  handheld.addEventListener?.('change', setup);
  reduced.addEventListener?.('change', setup);
  return setup;
})();
