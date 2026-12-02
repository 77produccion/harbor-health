// Art direction by route and named scene. No positional photo fallback.
export type EditorialMediaEntry = {
  hero: string;
  heroSrcset?: string;
  scenes?: Record<string, string>;
  video?: string;
};

export const editorialMedia: Record<string, EditorialMediaEntry> = {
  'health.how-it-works': {
    hero: '/images/health-editorial-process-800.jpg',
    heroSrcset: '/images/health-editorial-process-640.webp 640w, /images/health-editorial-process-1200.webp 1200w',
  },
  'health.trust': {
    hero: '/images/home-documents-1400.webp',
    heroSrcset: '/images/cinematic-documents-480.webp 480w, /images/cinematic-documents-800.webp 800w, /images/home-documents-1400.webp 1400w',
  },
  'health.professionals': {
    hero: '/images/home-clinician-poster-1600.webp',
    scenes: { 'patient-view': '/images/editorial-clinician-1000.webp' },
    video: '/videos/health-professional-720.mp4',
  },
  'health.demo': {
    hero: '/images/health-editorial-example-800.jpg',
    heroSrcset: '/images/health-editorial-example-640.webp 640w, /images/health-editorial-example-1200.webp 1200w',
  },
  'health.access': {
    hero: '/images/home-professional-900.webp',
  },
};
