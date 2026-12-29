// Every kind of business, grouped as on the page. Order is the order on the page.
export const groups = [
  { id: 'sell', en: 'Sell things', tr: 'Bir şey sat', ids: ['online-shop', 'import-resale', 'food-craft'] },
  { id: 'companies', en: 'Do the office work of companies', tr: 'Şirketlerin ofis işini yap', ids: ['office-automation', 'bookkeeping', 'recruiting'] },
  { id: 'studio', en: 'Make things for clients', tr: 'Müşteriler için üret', ids: ['local-websites', 'design-studio', 'content-studio', 'translation'] },
  { id: 'product', en: 'Build your own product', tr: 'Kendi ürününü kur', ids: ['niche-software', 'mobile-app', 'courses', 'niche-newsletter'] },
  { id: 'experience', en: 'Start from what you already know', tr: 'Bildiğin işten başla', ids: ['consulting', 'buy-a-business'] },
]
export const all = groups.flatMap((g) => g.ids)
