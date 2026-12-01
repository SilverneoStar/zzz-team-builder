import FactionLogo from './FactionLogo.jsx';
import { memberArt, setMemberIndex, useMemberIndex } from '../lib/memberArt.js';

// For Agents played as several people (Sunbringer): show them all as a
// collage, or pick one member's art for every card and portrait.
export default function MemberPicker({ agent: a }) {
  const cur = useMemberIndex(a);
  return (
    <div className="member-pick" role="group" aria-label="Show member">
      {[
        [-1, 'Strips'],
        [-2, 'Triangle'],
      ].map(([v, look]) => (
        <button
          key={v}
          className={`member-pick__btn member-pick__btn--all${v === -2 ? ' member-pick__btn--tri' : ''}`}
          aria-pressed={cur === v}
          onClick={() => setMemberIndex(a.id, v)}
        >
          <span className="member-pick__trio" aria-hidden="true">
            {a.members.map((m, i) => (
              <img key={m.key} src={memberArt(a, i)} alt="" width={16} height={16} loading="lazy" decoding="async" />
            ))}
          </span>
          <span>
            <b>All three</b>
            <small>{look}</small>
          </span>
        </button>
      ))}
      {a.members.map((m, i) => (
        <button
          key={m.key}
          className="member-pick__btn"
          aria-pressed={i === cur}
          onClick={() => setMemberIndex(a.id, i)}
        >
          <img src={memberArt(a, i)} alt="" width={28} height={28} loading="lazy" decoding="async" />
          <span>
            <b>{m.name.split(' ')[0]}</b>
            <small className="member-pick__dept" title={m.deptName}>
              <FactionLogo faction={m.faction} size={13} />
              {m.dept}
            </small>
          </span>
        </button>
      ))}
    </div>
  );
}
