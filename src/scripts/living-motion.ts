import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initLivingMotion() {
  const root = document.querySelector<HTMLElement>('[data-living-motion]');
  if (!root || root.dataset.livingMotion === 'ready') return;

  const hero = root.querySelector<HTMLElement>('[data-living-scene="home"]');
  const family = root.querySelector<HTMLElement>('[data-living-scene="family"]');
  const places = root.querySelector<HTMLElement>('[data-living-scene="places"]');
  if (!hero || !family || !places) return;

  gsap.registerPlugin(ScrollTrigger);
  const context = gsap.context(() => {
    const frame = hero.querySelector('[data-living-frame]');
    const heroPhoto = hero.querySelector('[data-living-photo]');
    const message = hero.querySelectorAll('[data-living-intro]');

    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from(frame, { opacity: 0.74, scale: 1.09, duration: 1.6, clearProps: 'opacity,transform' }, 0)
      .from(message, { y: 18, duration: 0.95, stagger: 0.07, clearProps: 'transform' }, 0.14);

    gsap.fromTo(heroPhoto, { yPercent: -3 }, {
      yPercent: 4,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });

    gsap.timeline({
      scrollTrigger: { trigger: family, start: 'top 85%', end: 'center 56%', scrub: true },
    })
      .fromTo(family.querySelector('[data-living-family-frame]'),
        { clipPath: 'inset(4% 8% 4% 0)' },
        { clipPath: 'inset(0% 0% 0% 0)', duration: 0.8, ease: 'power2.out' }, 0)
      .fromTo(family.querySelector('[data-living-detail]'), { y: 32 }, { y: 0, duration: 1, ease: 'none' }, 0);

    const flow = family.querySelector('[data-living-flow]');
    if (flow) {
      const steps = [...flow.querySelectorAll('[data-living-step]')];
      const sequence = gsap.timeline({
        scrollTrigger: { trigger: flow, start: 'top 87%', end: 'center 55%', scrub: true },
      });
      steps.forEach((step, index) => {
        const halo = step.querySelector('[data-living-halo]');
        const figure = step.querySelector('[data-living-figure]');
        const connector = step.querySelector('[data-living-flow-path]');
        const arrow = step.querySelector('.living-flow-connector > svg');
        const at = index * 0.43;
        sequence
          .fromTo(halo, { scale: 0.56, opacity: 0.32 }, { scale: 1, opacity: 1, duration: 0.42, ease: 'power2.out' }, at)
          .fromTo(figure, { y: 16, scale: 0.84, opacity: 0.16 }, { y: 0, scale: 1, opacity: 1, duration: 0.43, ease: 'power3.out' }, at + 0.06);
        if (connector && arrow) sequence
          .fromTo(connector, { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 0.25, ease: 'none' }, at + 0.29)
          .fromTo(arrow, { x: -3, opacity: 0 }, { x: 0, opacity: 1, duration: 0.21 }, at + 0.42);
      });
    }

    gsap.fromTo(places.querySelector('[data-living-photo]'), { yPercent: -4 }, {
      yPercent: 5,
      ease: 'none',
      scrollTrigger: { trigger: places, start: 'top bottom', end: 'bottom top', scrub: true },
    });
    gsap.from(places.querySelector('[data-living-copy]'), {
      y: 14, duration: 0.9, ease: 'power2.out', clearProps: 'transform',
      scrollTrigger: { trigger: places.querySelector('[data-living-copy]'), start: 'top 92%', once: true },
    });
  }, root);

  root.dataset.livingMotion = 'ready';
  let active = true;
  document.fonts.ready.then(() => { if (active) ScrollTrigger.refresh(); });
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    active = false;
    context.revert();
    delete root.dataset.livingMotion;
  });
}
