// The switch at the top of Tools: Compare gear (#tools), Compare (#compare: two
// teams, Agents or builds), the Agent
// collection (#collection: who you've recruited and who to pull next), or the
// Damage sim (#damage-sim), Pull calculator (#pull-calculator) and the Pull simulator (#pull-simulator).
export default function ToolSwitch({ current }) {
  const items = [
    { id: 'tools', label: 'Compare gear' },
    { id: 'compare', label: 'Compare' },
    { id: 'damage-sim', label: 'Damage sim' },
    { id: 'disc-checker', label: 'Disc checker' },
    { id: 'collection', label: 'Agent collection' },
    { id: 'inventory', label: 'Inventory' },
    { id: 'worth-pulling', label: 'Worth pulling' },
    { id: 'pull-calculator', label: 'Pull calculator' },
    { id: 'pull-simulator', label: 'Pull simulator' },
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
