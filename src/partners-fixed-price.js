const upworkIcon = '/assets/icons/upwork_icon_231982%201.png'
const projectCatalog = 'https://www.upwork.com/services/product/'

// Public listing prices and delivery estimates verified on November 30, 2026.
export const fixedPriceOffers = [
  {
    id: 'game-design-consultation',
    title: 'Game Design Consultation',
    image: '/assets/images/OfferGameDesignConsultation.png',
    description: 'Get expert feedback on your game, prototype or GDD in a 30–60 minute consultation, plus a PDF report with prioritized improvements.',
    url: projectCatalog + 'consulting-hr-an-expert-game-design-consultation-improvement-report-2090019185460074214',
    popular: true,
    tiers: [{ name: 'Consultation & report', price: 39, days: 5 }]
  },
  {
    id: 'game-concept-document',
    title: 'Game Concept Document',
    image: '/assets/images/OfferGameConceptDocument.png',
    description: 'Turn an early idea into a clear game concept your team can evaluate, discuss and plan around.',
    url: projectCatalog + 'design-a-streamlined-game-concept-document-for-your-game-2091127052476764292',
    tiers: [
      { name: 'Starter', price: 29, days: 3 },
      { name: 'Standard', price: 89, days: 5 },
      { name: 'Advanced', price: 159, days: 10 }
    ]
  },
  {
    id: 'game-design-document',
    title: 'Game Design Document',
    image: '/assets/images/OfferGameDesignDocument.png',
    description: 'Give your team a production-ready PDF that defines the gameplay loop, mechanics, systems and progression.',
    url: projectCatalog + 'design-a-professional-game-design-document-gdd-2089785634962545420',
    tiers: [
      { name: 'Starter', price: 39, days: 5 },
      { name: 'Standard', price: 119, days: 10 },
      { name: 'Advanced', price: 249, days: 21 }
    ]
  }
]

export function fixedPriceCatalog() {
  return `<section class="outsourcing-section fixed-price" id="fixed-price" aria-labelledby="fixed-price-title">
    <header>
      <h2 id="fixed-price-title">Fixed-price services</h2>
      <p>Choose a defined deliverable with upfront pricing. Compare packages and order through Upwork when you’re ready.</p>
    </header>
    <div class="fixed-price__grid">
      ${fixedPriceOffers.map(offer => `<article class="fixed-price__card">
        <a href="${offer.url}" data-fixed-offer="${offer.id}" target="_blank" rel="noopener noreferrer" aria-labelledby="offer-${offer.id}">
          <img class="fixed-price__cover" src="${offer.image}" alt="" width="1797" height="1348" loading="lazy">
          <div class="fixed-price__copy">
            ${offer.popular ? '<span class="fixed-price__badge">Popular</span>' : ''}
            <h3 id="offer-${offer.id}">${offer.title}</h3>
            <p>${offer.description}</p>
            <div class="fixed-price__meta">
              <b>${offer.tiers.length > 1 ? 'From ' : ''}$${offer.tiers[0].price}</b>
              <span><img src="${upworkIcon}" alt="" width="20" height="20"> Upwork</span>
            </div>
            <span class="fixed-price__cta">View service <span aria-hidden="true">→</span></span>
          </div>
        </a>
      </article>`).join('')}
    </div>
  </section>`
}

export function upworkDialog() {
  return `<dialog class="upwork-dialog" data-upwork-dialog aria-labelledby="upwork-dialog-title" aria-describedby="upwork-dialog-description">
    <form method="dialog">
      <button class="upwork-dialog__close" aria-label="Close" autofocus>×</button>
    </form>
    <img class="upwork-dialog__logo" src="${upworkIcon}" alt="Upwork" width="48" height="48">
    <h2 id="upwork-dialog-title">You’re heading to Upwork</h2>
    <p id="upwork-dialog-description">You can learn more about this service on Upwork. There’s no obligation to make a decision right now.</p>
    <p class="upwork-dialog__service" data-upwork-service></p>
    <ul class="upwork-dialog__tiers" data-upwork-tiers aria-label="Upwork packages"></ul>
    <div class="upwork-dialog__actions">
      <a class="outline" data-upwork-continue target="_blank" rel="noopener noreferrer">Continue to Upwork</a>
      <a href="mailto:contact@flatreality.eu">Contact us by email</a>
    </div>
  </dialog>`
}

export function bindUpworkDialog(root, signal) {
  const dialog = root.querySelector('[data-upwork-dialog]')
  const continueLink = dialog.querySelector('[data-upwork-continue]')
  root.addEventListener('click', event => {
    const link = event.target.closest('[data-fixed-offer]')
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const offer = fixedPriceOffers.find(item => item.id === link.dataset.fixedOffer)
    if (!offer || typeof dialog.showModal !== 'function') return

    event.preventDefault()
    dialog.querySelector('[data-upwork-service]').textContent = offer.title
    dialog.querySelector('[data-upwork-tiers]').innerHTML = offer.tiers.map(tier => `<li><span>${tier.name}</span><b>$${tier.price}</b><span>${tier.days} days</span></li>`).join('')
    continueLink.href = offer.url
    dialog.showModal()
  }, { signal })
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const bounds = dialog.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close()
  }, { signal })
  continueLink.addEventListener('click', () => dialog.close(), { signal })
}
