import gsap from 'gsap';

const bannerObservers = new WeakMap<HTMLElement, ResizeObserver>();
const bannerPlacements = new WeakMap<HTMLElement, () => void>();

export function revealCookieBanner(banner: HTMLElement) {
  const html = document.documentElement;
  const placeContentAboveBanner = () => {
    if (banner.hasAttribute('data-consent-inline')) {
      html.style.removeProperty('--harbor-cookie-offset');
      return;
    }
    const bottom = parseFloat(getComputedStyle(banner).bottom) || 0;
    html.style.setProperty('--harbor-cookie-offset', `${banner.offsetHeight + bottom + 8}px`);
  };
  const slot = document.querySelector('[data-cover-consent-slot]');
  if (slot) {
    const mobile = matchMedia('(max-width: 979px)');
    const original = document.createComment('consent banner');
    banner.before(original);
    const place = () => {
      banner.toggleAttribute('data-consent-inline', mobile.matches);
      if (mobile.matches) slot.append(banner);
      else original.after(banner);
      placeContentAboveBanner();
    };
    mobile.addEventListener('change', place);
    place();
    bannerPlacements.set(banner, () => {
      mobile.removeEventListener('change', place);
      original.after(banner);
      original.remove();
      banner.removeAttribute('data-consent-inline');
    });
  }
  banner.hidden = false;
  placeContentAboveBanner();
  html.dataset.cookiePromptOpen = '';
  const observer = new ResizeObserver(placeContentAboveBanner);
  observer.observe(banner);
  bannerObservers.set(banner, observer);
  const rings = banner.querySelectorAll('[data-consent-orbit]');
  const glyph = banner.querySelector('[data-consent-glyph]');
  const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
  timeline.fromTo(banner, { y: 22 }, { y: 0, duration: 0.52, clearProps: 'transform' }, 0)
    .fromTo(rings, { scale: 0.42, rotate: -70, opacity: 0 }, {
      scale: 1, rotate: 115, opacity: 1, duration: 0.82, stagger: 0.065,
    }, 0.08);
  if (glyph) timeline.fromTo(glyph, { scale: 0.58, rotate: -26, y: 7 }, {
    scale: 1, rotate: 0, y: 0, duration: 0.66, ease: 'back.out(1.65)', clearProps: 'transform',
  }, 0.19);
  return timeline;
}

export function dismissCookieBanner(banner: HTMLElement) {
  if (banner.hidden || banner.inert) return;
  banner.inert = true;
  gsap.to(banner, {
    y: 12,
    opacity: 0,
    duration: 0.18,
    ease: 'power1.in',
    overwrite: true,
    onComplete: () => {
      bannerObservers.get(banner)?.disconnect();
      bannerObservers.delete(banner);
      banner.hidden = true;
      bannerPlacements.get(banner)?.();
      bannerPlacements.delete(banner);
      const html = document.documentElement;
      delete html.dataset.cookiePromptOpen;
      html.style.removeProperty('--harbor-cookie-offset');
      gsap.set(banner, { clearProps: 'opacity,transform' });
    },
  });
}
