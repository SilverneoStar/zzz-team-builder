import { useState } from 'react';
import { loadAccount, mergeShowcase, saveAccount } from '../lib/account.js';
import { fetchShowcase, validUid } from '../lib/enka.js';
import { getMyUid, saveMyUid } from '../lib/myUid.js';

const when = (t) =>
  t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

// "Your account" (Worth pulling): the player's own UID. "Update from my
// showcase" reads the copies and W-Engines of the Agents in their in-game
// showcase into Your account (lib/account.js), apart from My builds, and marks
// them recruited. Other Agents' copies can be set on each banner's Why.
export default function AccountPanel({ onChange, onRecruited }) {
  const [acc, setAcc] = useState(loadAccount);
  const [uid, setUid] = useState(() => acc.uid || getMyUid().uid);
  const [state, setState] = useState({ busy: false, msg: '', error: '' });

  const update = async () => {
    const u = uid.trim();
    if (!validUid(u)) {
      setState({ busy: false, msg: '', error: 'A UID is 8 to 10 digits (Profile in the game).' });
      return;
    }
    setState({ busy: true, msg: '', error: '' });
    try {
      const showcase = await fetchShowcase(u);
      const { acc: next, read, unknown } = mergeShowcase(acc, u, showcase);
      if (!saveAccount(next)) throw new Error('Couldn’t save in this browser.');
      saveMyUid(u, showcase.nickname ?? '');
      setAcc(next);
      onRecruited?.(read);
      onChange?.();
      setState({
        busy: false,
        error: '',
        msg: read.length
          ? `Read ${read.length} Agent${read.length > 1 ? 's' : ''} from ${showcase.nickname || 'your'} showcase${
              unknown ? ` (${unknown} the site doesn’t have yet)` : ''
            }.`
          : 'Your showcase has no Agents in it yet: add some in the game (Profile → Agent Showcase).',
      });
    } catch (e) {
      setState({ busy: false, msg: '', error: e.message });
    }
  };

  const known = Object.keys(acc.agents).length;
  return (
    <div className="account">
      <p className="mini-title">
        Your account <span>so the advice matches your copies</span>
      </p>
      <div className="account__row">
        <input
          className="account__uid"
          inputMode="numeric"
          placeholder="Your UID"
          aria-label="Your UID"
          value={uid}
          onChange={(e) => setUid(e.target.value.replace(/\D/g, '').slice(0, 10))}
          onKeyDown={(e) => e.key === 'Enter' && update()}
        />
        <button type="button" className="btn btn--primary btn--small" onClick={update} disabled={state.busy}>
          {state.busy ? 'Reading…' : 'Update from my showcase'}
        </button>
      </div>
      {state.error && <p className="small account__err">{state.error}</p>}
      {state.msg && <p className="small account__ok">{state.msg}</p>}
      <p className="small muted">
        {known
          ? `Knows ${known} of your Agents${acc.updatedAt ? `, last read ${when(acc.updatedAt)}` : ''}. `
          : ''}
        Only Agents in your in-game showcase can be read; set others’ copies under a banner’s Why. Kept apart from My
        builds, so following someone else’s build there won’t change this.
      </p>
    </div>
  );
}
