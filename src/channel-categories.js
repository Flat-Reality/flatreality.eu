export const channelCategories = {
  studio: { label: 'Studio', icon: '/assets/icons/PartnersIcon.png' },
  'rain-heart': { label: 'RAIN HEART', icon: '/assets/icons/RainHeartIcon.png' },
  'the-nick': { label: 'The Nick', icon: '/assets/icons/TheNickIcon.png' },
  'fr-partners': { label: 'FR Partners', icon: '/assets/icons/PartnersIcon.png' }
}

export function articleCategories(article) {
  return [article.category, ...(article.additional_categories || [])]
}

export function categoryNames(article) {
  return articleCategories(article).map(key => channelCategories[key]?.label || 'Studio')
}

export function categoryName(article) {
  return categoryNames(article).join(' · ')
}

export function homeChannelArticles(articles, category) {
  if (category === 'rain-heart') {
    const posts = articles.filter(article => articleCategories(article).includes(category))
    if (posts.length) return posts.slice(0, 10)
    // Older studio digests predate multi-category publishing.
    return articles.filter(article => article.category === 'studio' &&
      article.content?.blocks?.some(block => block.type === 'header' && /\bRAIN HEART\b/i.test(block.data.text))
    ).slice(0, 10)
  }
  return articles.filter(article => {
    const keys = articleCategories(article)
    return category ? keys.includes(category) : keys.some(key => key !== 'fr-partners')
  }).slice(0, 2)
}
