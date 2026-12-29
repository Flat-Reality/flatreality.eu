import { basePath, localPath, translate } from './locale.js'

const cookieKey = 'fr-language'
export const currentLanguage = () => /^\/es(?:\/|$)/i.test(location.pathname) ? 'es' : 'en'

export function chooseInitialLanguage() {
  if (location.pathname !== '/' || new URLSearchParams(location.search).has('code')) return
  const saved = document.cookie.split('; ').find(value => value.startsWith(cookieKey + '='))?.split('=')[1]
  const locale = new Intl.Locale(navigator.language || 'en')
  const spanishRegions = new Set('ES AR BO CL CO CR CU DO EC GQ GT HN MX NI PA PE PR PY SV UY VE'.split(' '))
  if (saved === 'es' || (!saved && (locale.language === 'es' || spanishRegions.has(locale.region)))) {
    location.replace('/es/' + location.search + location.hash)
  }
}

export function changeLanguage(language) {
  if (!['en', 'es'].includes(language)) return
  document.cookie = cookieKey + '=' + language + '; Path=/; Max-Age=31536000; SameSite=Lax' +
    (location.protocol === 'https:' ? '; Secure' : '')
  location.assign(localPath(location.pathname, language) + location.search + location.hash)
}

export function localize(root) {
  if (currentLanguage() !== 'es') return
  for (const element of root.querySelectorAll('[aria-label], [placeholder]')) {
    for (const attribute of ['aria-label', 'placeholder']) {
      const value = element.getAttribute(attribute)
      if (value && translate(value) !== value) element.setAttribute(attribute, translate(value))
    }
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (!node.parentElement?.closest('script, style, [data-player-value], [data-article-shell] .channel-article, .channel-card:not(.channel-card--empty), .channel-index article, [contenteditable], textarea')) {
      const translated = translate(node.nodeValue)
      if (translated !== node.nodeValue) node.nodeValue = translated
    }
  }
  const selector = 'a[href^="/"]:not([href^="//"])'
  const links = root.matches?.(selector) ? [root] : root.querySelectorAll(selector)
  for (const link of links) {
    const url = new URL(link.href)
    const pathname = localPath(basePath(url.pathname), 'es')
    if (pathname !== url.pathname) link.setAttribute('href', pathname + url.search + url.hash)
  }
}
