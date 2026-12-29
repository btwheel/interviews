// Every kind of business, grouped as on the page. Order is the order on the page.
// The names of the groups are in locales/<lang>/messages.json under businessGroups.
export const groups = [
  { id: 'sell', ids: ['online-shop', 'import-resale', 'food-craft'] },
  { id: 'companies', ids: ['office-automation', 'bookkeeping', 'recruiting'] },
  { id: 'studio', ids: ['local-websites', 'design-studio', 'content-studio', 'translation'] },
  { id: 'product', ids: ['niche-software', 'mobile-app', 'courses', 'niche-newsletter'] },
  { id: 'experience', ids: ['consulting', 'buy-a-business'] },
]
export const all = groups.flatMap((g) => g.ids)
