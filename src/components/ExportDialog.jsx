import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CARD_THEMES } from '../lib/cardTheme.js';
import { CARD_SHAPES, EXPORT_SCALE, EXPORT_SIZES, TEAM_LAYOUTS, canvasToBlob } from '../lib/exportSettings.js';

// The team image drawing code loads only when a team image is made.
const renderTeamCard = (team, opts) => import('../lib/teamCard.js').then((m) => m.renderTeamCard(team, opts));

// The export size (1×, 2×, 3×) is remembered on this device.
const SIZE_KEY = 'zzz-team-builder:cardScale';
const savedScale = () => {
  try {
    const v = Number(localStorage.getItem(SIZE_KEY));
    return EXPORT_SIZES.some((x) => x.id === v) ? v : EXPORT_SCALE;
  } catch {
    return EXPORT_SCALE;
  }
};

// Dark or Light card colours, remembered on this device.
const THEME_KEY = 'zzz-team-builder:cardTheme';
const savedTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
};

// The team image layout is remembered on this device.
const LAYOUT_KEY = 'zzz-team-builder:cardLayout';
const savedLayout = () => {
  try {
    const v = localStorage.getItem(LAYOUT_KEY);
    return TEAM_LAYOUTS.some((l) => l.id === v) ? v : 'columns';
  } catch {
    return 'columns';
  }
};

// The Agent card shape (wide or tall) is remembered on this device.
const SHAPE_KEY = 'zzz-team-builder:cardShape';
const savedShape = () => {
  try {
    return localStorage.getItem(SHAPE_KEY) === 'tall' ? 'tall' : 'wide';
  } catch {
    return 'wide';
  }
};

// Small pictures of each layout for the picker.
const LAYOUT_ICONS = {
  columns: (
    <svg viewBox="0 0 48 27" aria-hidden="true">
      <rect x="3" y="5" width="12" height="18" rx="2" />
      <rect x="18" y="5" width="12" height="18" rx="2" />
      <rect x="33" y="5" width="12" height="18" rx="2" />
    </svg>
  ),
  squad: (
    <svg viewBox="0 0 48 27" aria-hidden="true">
      <path d="M6 4h8l-3 19H3Z" />
      <path d="M18 4h8l-3 19h-8Z" />
      <path d="M30 4h8l-3 19h-8Z" />
      <circle cx="42" cy="14" r="4" />
    </svg>
  ),
  wide: (
    <svg viewBox="0 0 48 27" aria-hidden="true">
      <rect x="6" y="5" width="36" height="20" rx="2" />
    </svg>
  ),
  tall: (
    <svg viewBox="0 0 48 27" aria-hidden="true">
      <rect x="15" y="1" width="18" height="25" rx="2" />
    </svg>
  ),
  simple: (
    <svg viewBox="0 0 48 27" aria-hidden="true">
      <rect x="3" y="3" width="9" height="12" rx="1" />
      <rect x="14" y="3" width="9" height="12" rx="1" />
      <rect x="25" y="3" width="9" height="12" rx="1" />
      <rect x="36" y="3" width="9" height="12" rx="1" />
      <rect x="2" y="16" width="44" height="2" />
      <rect x="3" y="20" width="42" height="5" rx="1" />
    </svg>
  ),
  square: (
    <svg viewBox="0 0 48 27" aria-hidden="true">
      <rect x="13" y="2" width="22" height="6.5" rx="1.5" />
      <rect x="13" y="10.2" width="22" height="6.5" rx="1.5" />
      <rect x="13" y="18.4" width="22" height="6.5" rx="1.5" />
    </svg>
  ),
};

const BASE = import.meta.env.BASE_URL;

const slug = (name) =>
  (name || 'team')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'team';

// Shows a rendered card with ways to save, copy or share it. By default it
// renders the team card; pass `render`, `title`, `name` and `suffix` for others.
export default function ExportDialog({
  team,
  onClose,
  render,
  title = 'Team image',
  name,
  suffix = 'zzz-team',
  kinds,
  kind,
  onKind,
}) {
  const label = name ?? team?.name;
  const [layout, setLayout] = useState(() => (render ? null : savedLayout()));
  const [shape, setShape] = useState(savedShape);
  const pickShape = (id) => {
    setShape(id);
    try {
      localStorage.setItem(SHAPE_KEY, id);
    } catch {
      /* storage unavailable */
    }
  };
  // Only some Agent cards come in both shapes.
  const shaped = !!kinds?.find((k) => k.id === kind)?.tall;
  const cardShape = shaped ? shape : 'wide';
  const fileName = () =>
    `${slug(label)}-${kind ? `${suffix}-${kind}${cardShape === 'tall' ? '-tall' : ''}` : `${suffix}${layout && layout !== 'columns' ? `-${layout}` : ''}`}${theme === 'light' ? '-light' : ''}.png`;
  const pickLayout = (id) => {
    setLayout(id);
    try {
      localStorage.setItem(LAYOUT_KEY, id);
    } catch {
      /* storage unavailable */
    }
  };
  const [scale, setScale] = useState(savedScale);
  const pickScale = (v) => {
    setScale(v);
    try {
      localStorage.setItem(SIZE_KEY, String(v));
    } catch {
      /* storage unavailable */
    }
  };
  const [theme, setTheme] = useState(savedTheme);
  const pickTheme = (v) => {
    setTheme(v);
    try {
      localStorage.setItem(THEME_KEY, v);
    } catch {
      /* storage unavailable */
    }
  };
  const [dims, setDims] = useState(null);
  const [url, setUrl] = useState(null);
  const [blob, setBlob] = useState(null);
  const [status, setStatus] = useState('');
  const closeRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let objectUrl;
    setUrl(null);
    (render
      ? render({ base: BASE, kind, scale, shape: cardShape, theme })
      : renderTeamCard(team, { base: BASE, layout, scale, theme })
    )
      .then((canvas) => {
        if (!cancelled) setDims([canvas.width, canvas.height]);
        return canvasToBlob(canvas);
      })
      .then((b) => {
        if (cancelled || !b) return;
        objectUrl = URL.createObjectURL(b);
        setBlob(b);
        setUrl(objectUrl);
      })
      .catch((err) => {
        console.error('Image failed', err);
        setStatus('Couldn’t create the image. Try again.');
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [team, layout, kind, scale, cardShape, theme]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const canCopy = typeof window.ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;
  const file = blob && new File([blob], fileName(), { type: 'image/png' });
  const canShare = !!(file && navigator.canShare?.({ files: [file] }));

  async function copy() {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setStatus('Image copied. Paste it into a chat or post.');
    } catch {
      setStatus('Your browser blocked copying. Use Save image instead.');
    }
  }

  async function share() {
    try {
      await navigator.share({ files: [file], title: label });
    } catch {
      /* share sheet closed */
    }
  }

  // Rendered on <body>, so no page panel (with its own layering) can sit above it.
  return createPortal(
    <div className="dialog-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="export-title">
        <header className="dialog__head">
          <h2 id="export-title" className="section-title">
            {title}
          </h2>
          <button ref={closeRef} className="btn btn--quiet" onClick={onClose}>
            Close
          </button>
        </header>

        {kinds && (
          <div className="layout-pick" role="radiogroup" aria-label="Card type">
            {kinds.map((k) => (
              <button
                key={k.id}
                type="button"
                role="radio"
                aria-checked={kind === k.id}
                className={`layout-pick__opt${kind === k.id ? ' is-on' : ''}`}
                onClick={() => (k.go ? (onClose(), (window.location.hash = k.go)) : onKind(k.id))}
              >
                <b>{k.label}</b>
                <span className="muted">{k.hint}</span>
              </button>
            ))}
          </div>
        )}

        {shaped && (
          <div className="layout-pick" role="radiogroup" aria-label="Card shape">
            {CARD_SHAPES.map((l) => (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={cardShape === l.id}
                className={`layout-pick__opt${cardShape === l.id ? ' is-on' : ''}`}
                onClick={() => pickShape(l.id)}
              >
                <span className="layout-pick__svg">{LAYOUT_ICONS[l.id]}</span>
                <b>{l.label}</b>
                <span className="muted">{l.hint}</span>
              </button>
            ))}
          </div>
        )}

        {layout && (
          <div className="layout-pick" role="radiogroup" aria-label="Image layout">
            {TEAM_LAYOUTS.map((l) => (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={layout === l.id}
                className={`layout-pick__opt${layout === l.id ? ' is-on' : ''}`}
                onClick={() => pickLayout(l.id)}
              >
                <span className="layout-pick__svg">{LAYOUT_ICONS[l.id]}</span>
                <b>{l.label}</b>
                <span className="muted">{l.hint}</span>
              </button>
            ))}
          </div>
        )}

        <div className="layout-pick layout-pick--size" role="radiogroup" aria-label="Card colours">
          {CARD_THEMES.map((x) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={theme === x.id}
              className={`layout-pick__opt${theme === x.id ? ' is-on' : ''}`}
              onClick={() => pickTheme(x.id)}
            >
              <b>{x.label}</b>
              <span className="muted">{x.id === 'dark' ? 'Black, like the game' : 'White, like Eous'}</span>
            </button>
          ))}
        </div>

        <div className="layout-pick layout-pick--size" role="radiogroup" aria-label="Image size">
          {EXPORT_SIZES.map((z) => (
            <button
              key={z.id}
              type="button"
              role="radio"
              aria-checked={scale === z.id}
              className={`layout-pick__opt${scale === z.id ? ' is-on' : ''}`}
              onClick={() => pickScale(z.id)}
              title={z.hint}
            >
              <b>{z.label}</b>
              <span className="muted">
                {z.id}×{scale === z.id && dims ? ` · ${dims[0]}×${dims[1]}` : ''}
              </span>
            </button>
          ))}
        </div>

        <div className="dialog__preview">
          {url ? (
            <img src={url} alt={`${title} for ${label}`} />
          ) : (
            <p className="muted">{status || 'Creating image…'}</p>
          )}
        </div>

        <div className="dialog__actions">
          {url && (
            <a className="btn btn--primary" href={url} download={fileName()}>
              Save image
            </a>
          )}
          {url && canCopy && (
            <button className="btn" onClick={copy}>
              Copy image
            </button>
          )}
          {url && canShare && (
            <button className="btn" onClick={share}>
              Share…
            </button>
          )}
          <p className="dialog__status" role="status" aria-live="polite">
            {url ? status : ''}
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
