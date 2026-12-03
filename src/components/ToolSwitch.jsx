// The switch at the top of Tools: Compare gear (#tools) or My Agents
// (#my-agents, the saved-build collection that used to have its own tab).
export default function ToolSwitch({ current }) {
  const items = [
    { id: 'tools', label: 'Compare gear' },
    { id: 'my-agents', label: 'My Agents' },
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
