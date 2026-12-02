type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };

// Decorative motion is brief and never loops, so it needs no floating controls.
const motionEnd = 4.4;

export function initEditorialVideos() {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  document.querySelectorAll<HTMLElement>('[data-editorial-video]').forEach((frame) => {
    if (frame.dataset.videoInitialized) return;
    const video = frame.querySelector<HTMLVideoElement>('video');
    const poster = frame.querySelector<HTMLImageElement>('img');
    if (!video || !poster) return;
    frame.dataset.videoInitialized = 'true';
    let visible = false;
    let finished = false;
    let refused = false;
    let stopTimer: number | undefined;
    const sync = () => { frame.dataset.playing = String(!video.paused && !video.ended); };
    const finish = () => {
      finished = true;
      video.pause();
      frame.dataset.videoFinished = '';
      sync();
    };
    const apply = () => {
      if (!visible || document.hidden || finished || refused || connection?.saveData ||
        ['slow-2g', '2g'].includes(connection?.effectiveType ?? '')) {
        video.pause();
        return;
      }
      if (!poster.complete) return;
      if (!video.hasAttribute('src')) {
        video.muted = true;
        video.src = video.dataset.videoSrc!;
      }
      void video.play().catch((error: DOMException) => {
        if (error.name !== 'AbortError') refused = true;
        sync();
      });
    };
    video.addEventListener('playing', () => {
      if (!visible || document.hidden || finished) {
        video.pause();
        return;
      }
      frame.classList.add('has-video-frame');
      sync();
      // Cap elapsed visible motion even if frame events arrive late.
      window.clearTimeout(stopTimer);
      stopTimer = window.setTimeout(finish, Math.max(0, motionEnd - video.currentTime) * 1000);
    });
    video.addEventListener('timeupdate', () => {
      if (!finished && video.currentTime >= motionEnd) finish();
    });
    video.addEventListener('pause', () => {
      window.clearTimeout(stopTimer);
      sync();
    });
    video.addEventListener('ended', finish);
    video.addEventListener('error', () => {
      refused = true;
      video.pause();
      frame.classList.remove('has-video-frame');
      sync();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.2;
      apply();
    }, { threshold: [0, 0.2] });
    observer.observe(frame);
    if (!poster.complete) {
      poster.addEventListener('load', apply, { once: true });
      poster.addEventListener('error', apply, { once: true });
    }
    document.addEventListener('visibilitychange', apply);
    connection?.addEventListener('change', apply);
    window.addEventListener('pagehide', () => video.pause());
    window.addEventListener('pageshow', apply);
  });
}
