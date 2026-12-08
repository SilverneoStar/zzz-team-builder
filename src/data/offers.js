// Other ways to get an Agent besides Signal Search, for "Worth pulling":
// selector events (free or paid) and the Collectible Exchange. Dates are the
// event's days (server time); add each one as it's announced.
export const OFFERS = [
  {
    name: '2nd anniversary gift',
    kind: 'free',
    choose: 1,
    v: '3.1',
    start: '2026-07-28',
    end: '2026-09-08',
    agents: ['jane-doe', 'soldier-0-anby', 'trigger', 'hugo-vlad', 'lucia-elowen'],
  },
  {
    // Ticket stubs come from top-ups, the Inter-Knot Membership, the New Eridu
    // City Fund and cash invitation gifts; the pick can be taken as 2 Special
    // Invitation Letters instead.
    name: 'Filmgoer Thank-You Gift',
    kind: 'paid',
    // You choose one of these (or the invitation letters).
    choose: 1,
    v: '3.4',
    start: '2026-12-02',
    end: '2027-01-12',
    agents: ['ukinami-yuzuha', 'ju-fufu', 'evelyn-chevalier'],
  },
];

// Store → Collectible Exchange → Agent Exchange: Agents Special Invitation
// Letters can be traded for (besides the standard S-Ranks). Letters come from
// copies past M6 and from paid events. The list may change between versions.
export const INVITATION_EXCHANGE = new Set(['burnice-white', 'jane-doe', 'qingyi']);
