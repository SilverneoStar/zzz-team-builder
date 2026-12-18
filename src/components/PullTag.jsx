import { CLASSIC, setTagStyle, useTagStyle } from '../lib/tagStyle.js';

/** A pull value's tag: the percentage and its tier, or the classic wording. */
export default function PullTag({ pull, title }) {
  const style = useTagStyle();
  if (!pull) return null;
  if (style === 'classic' || !pull.tier)
    return (
      <span className={`pullval is-${pull.verdict}`} title={title}>
        {pull.classicLabel ?? (pull.tier ? CLASSIC[pull.verdict] : (pull.label ?? CLASSIC[pull.verdict]))}
      </span>
    );
  return (
    <span className={`pullval is-tier-${pull.tier.id}`} title={title}>
      {pull.value != null && <b>{pull.value}%</b>}
      {pull.label ?? pull.tier.label}
    </span>
  );
}

/** The tag style switch, for the Worth pulling options. */
export function TagStyleSwitch() {
  const style = useTagStyle();
  return (
    <div className="chips" role="radiogroup" aria-label="Tags">
      <span className="muted small">Tags</span>
      {[
        ['tiers', 'Tiers with %'],
        ['classic', 'Classic'],
      ].map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="radio"
          className="chip chip--small"
          aria-checked={style === id}
          aria-pressed={style === id}
          title={
            id === 'classic' ? 'Worth pulling, Your call or Save for another' : 'A percentage and one of five tiers'
          }
          onClick={() => setTagStyle(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
