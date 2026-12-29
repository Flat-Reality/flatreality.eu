import { basePath } from './locale.js'

export function faviconForPath(path) {
  const route = basePath(path)
  if (/^\/(?:games\/)?rainheart(?:\/|$)/i.test(route)) {
    return { href: '/assets/rainheart/favicon.png', type: 'image/png' }
  }
  if (/^\/partners(?:\/|$)/i.test(route)) {
    return { href: '/assets/logos/PartnersLogo.jpg', type: 'image/jpeg' }
  }
  return { href: '/assets/logos/StudioLogo.png', type: 'image/png' }
}
