declare module 'virtual:translations' {
  type Content = Omit<typeof import('./content.en'), 'categories' | 'track'> & {
    track?: (typeof import('./content.en'))['track']
  }
  const translations: Record<string, () => Promise<Content>>
  export default translations
}

declare const __REPO__: string
