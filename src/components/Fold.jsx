import { useState } from 'react';

const BASE = import.meta.env.BASE_URL;
const key = (id) => `zzz-team-builder:fold:${id}`;

// A section that folds away (Worth pulling), headed by a Cortado or Matcha
// sticker. Whether it's open is remembered in this browser.
export default function Fold({ id, sticker, title, sub, count, children, defaultOpen = true }) {
  const [open, setOpen] = useState(() => {
    try {
      const v = localStorage.getItem(key(id));
      return v == null ? defaultOpen : v === '1';
    } catch {
      return defaultOpen;
    }
  });
  return (
    <details
      className="fold"
      open={open}
      onToggle={(e) => {
        const v = e.currentTarget.open;
        setOpen(v);
        try {
          localStorage.setItem(key(id), v ? '1' : '0');
        } catch {
          /* not remembered */
        }
      }}
    >
      <summary className="fold__head">
        {sticker && (
          <img className="fold__sticker" src={`${BASE}${sticker}`} alt="" width="48" height="48" decoding="async" />
        )}
        <span className="fold__text">
          <span className="fold__title">{title}</span>
          {sub && <span className="fold__sub">{sub}</span>}
        </span>
        {count != null && <span className="fold__count">{count}</span>}
        <span className="fold__chev" aria-hidden="true" />
      </summary>
      <div className="fold__body">{children}</div>
    </details>
  );
}
