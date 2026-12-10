import { Children, useEffect, useRef, useState } from 'react';

// A row of cards that scrolls sideways one card (or `perView` cards) at a time,
// with arrows and a count, so long lists take less scrolling down. Swipes on
// phones; the arrows and the count follow the scroll position.
// `steady`: as tall as the tallest card, so the height doesn't jump while scrolling.
export default function Carousel({ label, perView = 1, perViewWide = perView, steady = false, children }) {
  const track = useRef(null);
  const items = Children.toArray(children);
  const [at, setAt] = useState(0);
  const [view, setView] = useState(perView);

  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    const sync = () => {
      const slide = el.firstElementChild;
      const w = slide ? slide.getBoundingClientRect().width : el.clientWidth;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const first = Math.round(el.scrollLeft / Math.max(1, w + gap));
      const n = Math.max(1, Math.round((el.clientWidth + gap) / Math.max(1, w + gap)));
      setAt(first);
      setView(n);
      // As tall as the cards in view, so a short card doesn't leave a gap below it.
      const inView = [...el.children].slice(first, first + n);
      const h = Math.max(0, ...inView.map((c) => c.firstElementChild?.offsetHeight ?? c.offsetHeight));
      // Steady ones keep the grid's own height: the row fits the tallest card.
      if (steady) el.style.height = '';
      else if (h) el.style.height = `${h + 8}px`;
    };
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(sync) : null;
    [...el.children].forEach((c) => c.firstElementChild && ro?.observe(c.firstElementChild));
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      ro?.disconnect();
      el.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [items.length, steady]);

  const go = (dir) => {
    const el = track.current;
    if (!el) return;
    const slide = el.firstElementChild;
    const w = slide ? slide.getBoundingClientRect().width : el.clientWidth;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: dir * (w + gap) * view, behavior: 'smooth' });
  };

  const last = Math.max(0, items.length - view);
  const shown = Math.min(at, last);
  return (
    <div className="carousel" role="region" aria-roledescription="carousel" aria-label={label}>
      <ul ref={track} className="carousel__track" style={{ '--per': perView, '--per-wide': perViewWide }}>
        {items.map((child, i) => (
          <li key={child.key ?? i} className="carousel__slide" aria-label={`${i + 1} of ${items.length}`}>
            {child}
          </li>
        ))}
      </ul>
      {items.length > view && (
        <div className="carousel__nav">
          <button
            type="button"
            className="carousel__btn"
            onClick={() => go(-1)}
            disabled={shown <= 0}
            aria-label="Previous"
          >
            ‹
          </button>
          <span className="carousel__count">
            {shown + 1}
            {view > 1 ? `–${Math.min(items.length, shown + view)}` : ''} of {items.length}
          </span>
          <button
            type="button"
            className="carousel__btn"
            onClick={() => go(1)}
            disabled={shown >= last}
            aria-label="Next"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
