// The switch at the top of Tools: Compare gear (#tools) or the Agent
// collection (#collection: who you've recruited and who to pull next), or the
// Pull calculator (#pull-calculator).
export default function ToolSwitch({ current }) {
  const items = [
    { id: 'tools', label: 'Compare gear' },
    { id: 'disc-checker', label: 'Disc checker' },
    { id: 'collection', label: 'Agent collection' },
    { id: 'worth-pulling', label: 'Worth pulling' },
    { id: 'pull-calculator', label: 'Pull calculator' },
  ];
  return (
    <nav className="toolswitch" aria-label="Tools">
      {items.map((it) => (
        <a key={it.id} href={`#${it.id}`} className="chip" aria-current={current === it.id ? 'page' : undefined}>
          {it.label}
        </a>
      ))}
    </nav>
  );
}
