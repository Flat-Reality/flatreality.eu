import { andyScarlett } from './channel-authors.js'
import { articleCategories, categoryNames } from './channel-categories.js'

const site = 'https://flatreality.eu'
export const studio = { '@type': 'Organization', '@id': site + '/#organization', name: 'Flat Reality' }
export const provider = {
  '@type': 'Organization', '@id': site + '/partners/#organization',
  name: 'Flat Reality Partners', url: site + '/partners/', parentOrganization: studio
}
export const games = [
  { '@type': 'VideoGame', '@id': site + '/games/rainheart/#game', name: 'RAIN HEART', url: site + '/games/rainheart/', publisher: studio },
  { '@type': 'VideoGame', '@id': site + '/games/#the-nick', name: 'The Nick (Legacy)', url: 'https://thenick.flatreality.eu/', creator: studio }
]
const topics = { studio, 'rain-heart': games[0], 'the-nick': games[1], 'fr-partners': provider }

export function articleRelations(article) {
  return {
    '@id': site + '/channel/' + article.slug + '/#article',
    articleSection: categoryNames(article),
    about: articleCategories(article).map(key => topics[key]).filter(Boolean),
    author: article.content?.author === andyScarlett.id ? {
      '@type': 'Person', '@id': site + '/#' + andyScarlett.id,
      name: andyScarlett.name, image: site + andyScarlett.image
    } : studio
  }
}

export function pageSchema(route, url, entity) {
  const path = route.path.replace(/^es(\/|$)/, '')
  return {
    '@context': 'https://schema.org',
    '@type': ['games', 'channel', 'partners/case-studies'].includes(path) ? 'CollectionPage' : 'WebPage',
    '@id': url, url, name: route.title, description: route.description,
    inLanguage: route.article ? 'en' : route.language || 'en',
    isPartOf: { '@id': site + '/#website' },
    publisher: studio,
    mainEntity: entity ? { '@id': entity['@id'] } : undefined,
    about: path === 'games' ? games : path.startsWith('partners') ? provider : !path ? studio : undefined
  }
}

