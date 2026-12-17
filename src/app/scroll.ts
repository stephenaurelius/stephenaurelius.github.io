/** Smooth scroll that re-evaluates the target every frame so layout shifts can't make it land short. */
export function scrollToEl(el: HTMLElement) {
  const target = () => el.getBoundingClientRect().top + window.scrollY - 64;
  const start = window.scrollY, t0 = performance.now(), dur = 700;
  const frame = (now: number) => {
    const k = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - k, 3);
    window.scrollTo({ top: start + (target() - start) * e, behavior: 'instant' });
    if (k < 1) requestAnimationFrame(frame);
    else setTimeout(() => { if (Math.abs(target() - window.scrollY) > 4) window.scrollTo({ top: target(), behavior: 'instant' }); }, 500);
  };
  requestAnimationFrame(frame);
}
