// Links to the fan-run Cortado accounts and community Discord.
// These are the project's own channels, not official Zenless Zone Zero ones,
// and the footer says so next to them.

const LINKS = [
  {
    id: 'x',
    label: 'X',
    handle: '@SilverStarneo',
    href: 'https://x.com/SilverStarneo',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z"
        />
      </svg>
    ),
  },
  {
    id: 'facebook',
    label: 'Facebook',
    handle: 'SSN-Cortado',
    href: 'https://www.facebook.com/share/19TtHpBbu3/',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M13.5 21.9v-7.4h2.6l.4-3.1h-3V9.5c0-.9.3-1.5 1.6-1.5h1.6V5.2c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.3H7.9v3.1h2.6v7.4a10 10 0 1 1 3 0Z"
        />
      </svg>
    ),
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@ssn_cortado',
    href: 'https://www.instagram.com/ssn_cortado/',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5h.01" />
      </svg>
    ),
  },
  {
    // A plain chat bubble rather than the Discord logo, as in the rest of the brand.
    id: 'discord',
    label: 'Discord',
    handle: 'Community server',
    href: 'https://discord.gg/8rAN4KPq6E',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12Z" />
        <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" />
      </svg>
    ),
  },
];

// The other team builders, introduced by Matcha, Cortado’s sister.
const SISTER_SITES = [
  {
    url: 'https://silverneostar.github.io/',
    name: 'All team builders',
    about: 'SilverStarNeo Galactic Café, the home of every builder',
    icon: 'mascot.svg',
  },
  {
    url: 'https://silverneostar.github.io/nte-team-builder/',
    name: 'NTE Team Builder',
    about: 'Teams, builds and farming for Neverness to Everness',
  },
  {
    url: 'https://silverneostar.github.io/sp-team-builder/',
    name: 'Silver Palace Team Builder',
    about: 'Teams, builds and farming for Silver Palace',
  },
];

// The footer's three columns: follow (with where to send requests), the
// sister sites, and the about notes the page passes in as children.
export default function SocialLinks({ children }) {
  return (
    <div className="foot__grid">
      <section className="foot__col social" aria-labelledby="social-title">
        <h2 id="social-title" className="social__title">
          Follow Cortado
        </h2>
        <ul className="social__list">
          {LINKS.map((l) => (
            <li key={l.id}>
              <a
                className={`social__link social__link--${l.id}`}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${l.label}: ${l.handle} (opens in a new tab)`}
              >
                <span className="social__icon">{l.icon}</span>
                <span className="social__text">
                  <span className="social__name">{l.label}</span>
                  <span className="social__handle">{l.handle}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="foot__ask">
          <b>Got a suggestion or request?</b> Check the pinned posts on our socials and leave it there.
        </p>
      </section>
      <section className="foot__col" aria-labelledby="sister-title">
        <h2 id="sister-title" className="social__title">
          Also by Cortado
        </h2>
        {SISTER_SITES.map((site) => (
          <a key={site.url} className="sister" href={site.url} target="_blank" rel="noopener noreferrer">
            <img
              className="sister__icon"
              src={`${import.meta.env.BASE_URL}${site.icon ?? 'matcha/link.webp'}`}
              alt=""
              width="52"
              height="50"
              loading="lazy"
            />
            <span className="sister__text">
              <span className="sister__name">{site.name}</span>
              <span className="sister__game">{site.about}</span>
            </span>
            <span className="sister__arrow" aria-hidden="true">
              →
            </span>
          </a>
        ))}
      </section>
      <section className="foot__col" aria-labelledby="about-title">
        <h2 id="about-title" className="social__title">
          About this site
        </h2>
        {children}
        <p className="social__note">
          These are the fan-run accounts and community server of this site, not official Zenless Zone Zero channels. For
          official news, follow the game&apos;s own accounts.
        </p>
      </section>
    </div>
  );
}
