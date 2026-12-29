// Fit a single glide to the viewport. A faster native swipe always wins.
export function introMotion(start, height, scrollY, now) {
  const t = Math.min(1, Math.max(0, (now - start.at) / 950));
  const eased = t * t * t * (t * (t * 6 - 15) + 10);
  return {
    top: Math.max(scrollY, start.from + (height - start.from) * eased),
    complete: t === 1 || scrollY >= height - 1,
    // Let an early tap finish the pressing before the disc leaves the screen.
    pressTime: Math.min(3, t * 7),
  };
}
