// The pull simulator's full reveal: put the tape in, one TV per search picks up the
// ranks, then every result gets the screen, and the usual results close it. All
// drawn by this site; only the Agent and W-Engine pictures are the game's.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { WALL_MS, drawWall } from '../lib/tvWall.js';
import { SPECIALTY_BY_ID } from '../data/game.js';
import AttributeGlyph from './AttributeGlyph.jsx';
import SpecialtyIcon from './SpecialtyIcon.jsx';

export const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function Tape() {
  return (
    <svg className="fr-tape__tape" viewBox="0 0 320 178" aria-hidden="true">
      <rect x="3" y="3" width="314" height="172" rx="10" fill="#1b1d24" stroke="#000" strokeWidth="5" />
      <rect x="10" y="10" width="300" height="9" rx="4" fill="#30333e" />
      <path d="M26 30 H294 V104 H26 Z" fill="#f3f0e4" />
      <path d="M26 30 H294 V48 H26 Z" fill="#ff9a1f" />
      <path d="M26 48 H294 V54 H26 Z" fill="#ffd53a" />
      <text
        x="38"
        y="45"
        fontSize="15"
        fontWeight="900"
        fill="#1a1200"
        fontFamily="'Big Shoulders Display', sans-serif"
        letterSpacing="1"
      >
        SIGNAL SEARCH
      </text>
      <path d="M40 72 H226 M40 86 H190" stroke="#b9b39c" strokeWidth="3" strokeLinecap="round" />
      <path d="M268 64 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1 Z" fill="#1b1d24" />
      <rect x="66" y="114" width="188" height="50" rx="8" fill="#0b0c11" stroke="#3a3e4b" strokeWidth="3" />
      {[104, 216].map((x) => (
        <g key={x} transform={`translate(${x} 139)`}>
          <circle r="19" fill="#e9ecf4" />
          <circle r="8" fill="#0b0c11" />
          <path d="M0 -19 V-8 M16.5 9.5 L7 4 M-16.5 9.5 L-7 4" stroke="#0b0c11" strokeWidth="5" />
        </g>
      ))}
      <rect x="130" y="124" width="60" height="30" fill="#3b2b24" />
    </svg>
  );
}

function Wall({ ranks, onDone }) {
  const ref = useRef(null);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv.getContext('2d');
    const seed = Math.floor(Math.random() * 1e6);
    let t0;
    let id;
    const size = () => {
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = cv.clientWidth * d;
      cv.height = cv.clientHeight * d;
    };
    size();
    window.addEventListener('resize', size);
    const frame = (now) => {
      t0 ??= now;
      drawWall(ctx, cv.width, cv.height, now - t0, ranks, seed);
      if (now - t0 < WALL_MS) id = requestAnimationFrame(frame);
      else done.current();
    };
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', size);
    };
  }, [ranks]);
  return <canvas ref={ref} className="fr__canvas" />;
}

function Result({ x }) {
  const word = `${x.name} `.toUpperCase();
  return (
    <div className={`fr-res is-${x.rank}${x.engine ? ' is-engine' : ''}`}>
      <div className="fr-res__words" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i}>{word.repeat(Math.max(2, Math.ceil(70 / word.length)))}</span>
        ))}
      </div>
      <span className="fr-res__slash" />
      <div className="fr-res__pic">{x.art}</div>
      <div className="fr-res__plate">
        <b className="fr-res__rank">{x.rank}</b>
        <div>
          <strong className="fr-res__name">{x.name}</strong>
          <span className="fr-res__sub">
            {x.tag && <span className={`fr-res__tag${x.won ? ' is-won' : ''}`}>{x.tag}</span>}
            {x.attribute && <AttributeGlyph attribute={x.attribute} size={22} />}
            {x.specialty && <SpecialtyIcon specialty={x.specialty} size={22} />}
            {SPECIALTY_BY_ID[x.specialty]?.name}
            {x.engine ? ' W-Engine' : ''}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * items: this press's results in order, each { rank, name, art, engine,
 * attribute, specialty, tag, won }. children: the results shown at the end.
 */
export default function FullReveal({ items, onAgain, onClose, again, children }) {
  const [stage, setStage] = useState('tape');
  const [i, setI] = useState(0);
  const box = useRef(null);
  const ranks = useRef(items.map((x) => x.rank)).current;

  useEffect(() => {
    const before = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    box.current.focus();
    return () => {
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, []);
  useEffect(() => {
    if (stage !== 'in') return undefined;
    const t = setTimeout(() => setStage('wall'), 900);
    return () => clearTimeout(t);
  }, [stage]);

  const next = () => {
    if (stage === 'tape') setStage('in');
    else if (stage === 'card') {
      if (i + 1 < items.length) setI(i + 1);
      else setStage('end');
    }
  };
  // Skip still stops at every S-Rank.
  const skip = () => {
    const from = stage === 'card' ? i + 1 : 0;
    const s = items.findIndex((x, k) => k >= from && x.rank === 'S');
    if (s < 0) setStage('end');
    else {
      setI(s);
      setStage('card');
    }
  };
  const key = (e) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'Tab') {
      const f = [...box.current.querySelectorAll('button, a[href]')];
      const edge = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === edge || document.activeElement === box.current) {
        e.preventDefault();
        (e.shiftKey ? f[f.length - 1] : f[0])?.focus();
      }
    } else if (e.target === box.current && ['Enter', ' ', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      next();
    }
  };

  return createPortal(
    <div
      ref={box}
      className={`fr fr--${stage}`}
      role="dialog"
      aria-modal="true"
      aria-label="Signal Search"
      tabIndex={-1}
      onKeyDown={key}
      onClick={next}
    >
      {(stage === 'tape' || stage === 'in') && (
        <div className={`fr-tape${stage === 'in' ? ' is-in' : ''}`}>
          <div className="fr-tape__deck">
            <div className="fr-tape__slot">
              <Tape />
            </div>
            <span className="fr-tape__lip" />
            <span className="fr-tape__clock">{stage === 'in' ? 'PLAY ▶' : 'INSERT'}</span>
            <span className="fr-tape__keys" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
          <p className="fr__hint">Tap to put the tape in</p>
        </div>
      )}
      {stage === 'wall' && <Wall ranks={ranks} onDone={() => setStage('card')} />}
      {stage === 'card' && (
        <>
          <Result key={i} x={items[i]} />
          <p className="fr__hint">Tap to continue{items.length > 1 ? ` · ${i + 1} / ${items.length}` : ''}</p>
        </>
      )}
      {stage === 'end' && (
        <div className="fr-end" onClick={(e) => e.stopPropagation()}>
          <div className="fr-end__in">
            {children}
            <div className="fr-end__go">
              <button type="button" className="btn btn--primary" onClick={onAgain}>
                {again}
              </button>
              <button type="button" className="btn" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
      <button
        type="button"
        className="fr__x"
        onClick={(e) => {
          e.stopPropagation();
          if (stage === 'end') onClose();
          else skip();
        }}
      >
        {stage === 'end' ? 'Close ✕' : 'Skip »'}
      </button>
    </div>,
    document.body,
  );
}
