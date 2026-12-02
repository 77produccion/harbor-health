import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { enterHero, openMedia, refreshOnMedia } from './editorial-motion';

gsap.registerPlugin(ScrollTrigger);

export function initHealthEditorial() {
  const story = document.querySelector<HTMLElement>('[data-health-story]');
  const cover = document.querySelector<HTMLElement>('[data-health-cover]');
  const heroCopy = cover?.querySelector<HTMLElement>('[data-hero-copy]');
  if (!story || !cover || !heroCopy) return;

  const chapters = [...story.querySelectorAll<HTMLElement>('[data-health-chapter]')];
  const links = [...story.querySelectorAll<HTMLAnchorElement>('[data-health-chapter-link]')];
  const disclosures = [...document.querySelectorAll<HTMLDetailsElement>('.hw-faq details')];
  const onDisclosure = () => ScrollTrigger.refresh();
  disclosures.forEach((details) => details.addEventListener('toggle', onDisclosure));
  const coverResize = new ResizeObserver(onDisclosure);
  coverResize.observe(cover);

  const context = gsap.context(() => {
    enterHero(heroCopy, false);
    const frame = cover.querySelector('[data-cover-media]');
    const sheet = cover.querySelector('[data-cover-sheet]');
    const orbit = cover.querySelector('[data-cover-orbit]');
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from(frame, { y: 36, scale: 0.95, duration: 1.05, clearProps: 'transform' }, 0.08)
      .fromTo(sheet, { y: 42, rotation: -8 }, { y: 0, rotation: -3, duration: 1.25 }, 0.26)
      .fromTo(orbit, { opacity: 0.3, scale: 0.8 }, { opacity: 1, scale: 1, duration: 1.2 }, 0.05);

    chapters.forEach((chapter, index) => {
      const visual = chapter.querySelector<HTMLElement>('[data-health-visual]')!;
      const plate = visual.querySelector('[data-health-plate]');
      const inset = visual.querySelector('[data-story-inset]');
      const heading = chapter.querySelector('[data-health-chapter-title]');
      const explainer = visual.querySelector('[data-health-explainer]');
      const reveal = gsap.timeline({
        scrollTrigger: { trigger: visual, start: 'clamp(top 94%)', end: 'clamp(center 48%)', scrub: 0.55 },
      })
        .fromTo(plate, {
          clipPath: index === 1 ? 'inset(12% 4% 14% 13%)' : 'inset(11% 16% 12% 5%)',
        }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', duration: 1 }, 0)
      if (explainer) {
        reveal.fromTo(explainer, { '--explainer-line': 0.12 }, {
          '--explainer-line': 1, ease: 'none', duration: 1,
        }, 0);
      } else {
        reveal.fromTo(inset, index === 0 ? { y: 24, rotation: -1.6 } : { x: 18 }, {
          x: 0, y: 0, rotation: 0, duration: 1, ease: 'power2.out',
        }, 0);
      }
      gsap.from(heading, {
        y: 18, duration: 0.65, ease: 'power3.out', clearProps: 'transform',
        scrollTrigger: { trigger: chapter, start: 'clamp(top 82%)', once: true },
      });
    });

    const updateStory = () => {
      const active = chapters.findLast((chapter) => chapter.getBoundingClientRect().top < innerHeight * 0.45);
      if (active) story.dataset.healthActive = active.dataset.healthChapter;
      else delete story.dataset.healthActive;
      for (const link of links) {
        if (active && link.dataset.healthChapterLink === active.dataset.healthChapter) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    };
    ScrollTrigger.create({
      trigger: story,
      start: 'top 78%',
      end: 'bottom top',
      onUpdate: updateStory,
      onRefresh: updateStory,
    });

    document.querySelectorAll<HTMLElement>('[data-knowledge-backdrop]')
      .forEach((visual) => openMedia(visual));
    const roles = document.querySelector('[data-health-professional-paths]');
    if (roles) {
      gsap.fromTo(roles, { '--health-roles-line': 0.12 }, {
        '--health-roles-line': 1, ease: 'none',
        scrollTrigger: { trigger: roles, start: 'top 90%', end: 'center 58%', scrub: 0.5 },
      });
    }
    const trustPath = document.querySelector<HTMLElement>('.health-trust-path');
    if (trustPath) {
      gsap.fromTo(trustPath, { '--health-trust-progress': 0.12 }, {
        '--health-trust-progress': 1, ease: 'none',
        scrollTrigger: { trigger: trustPath, start: 'top 88%', end: 'bottom 60%', scrub: 0.55 },
      });
      trustPath.querySelectorAll('[data-knowledge-node]').forEach((node) => {
        gsap.fromTo(node.querySelector('.health-trust-mark'), { scale: 0.78 }, {
          scale: 1, ease: 'power2.out',
          scrollTrigger: { trigger: node, start: 'top 90%', end: 'top 63%', scrub: 0.45 },
        });
      });
    }
    const endingPhoto = document.querySelector<HTMLElement>('[data-health-ending-photo]');
    if (endingPhoto) {
      openMedia(endingPhoto);
      gsap.fromTo(endingPhoto.querySelector('img'), { scale: 1.15 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: endingPhoto, start: 'top 95%', end: 'center 50%', scrub: 0.6 },
      });
    }
  }, document.body);

  refreshOnMedia(document.body, () => {
    coverResize.disconnect();
    disclosures.forEach((details) => details.removeEventListener('toggle', onDisclosure));
    context.revert();
  });
}
