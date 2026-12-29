import { games } from './site-schema.js'

const assets = '/assets/rainheart'
const steam = 'https://store.steampowered.com/app/4397540/RAIN_HEART/'

export const rainHeartSeo = {
  title: 'RAIN HEART — Flat Reality',
  description: 'Follow Alex Bow through a small Ukrainian town in RAIN HEART, a psychological horror game from Flat Reality. Watch the reveal trailer and compare editions.',
  canonical: 'https://flatreality.eu/games/rainheart/',
  image: 'https://flatreality.eu/assets/rainheart/rain-heart.png',
  imageAlt: 'RAIN HEART — Alex Bow',
  imageWidth: 1232, imageHeight: 706
}

const chapters = [
  ['years', 'Meet Alex Bow', 'Alex has a favourite rock band, a friend and a plan to leave his small Ukrainian town. Follow him from childhood into adulthood, one memory at a time.'],
  ['town', 'Everybody knows you here', 'Buy a snack on the way home. Cross the street. Listen to the rumours at school. In a town this small, even a quiet courtyard has a story.'],
  ['night', 'When the streets change', 'A familiar road can turn into a nightmare. Run, hide or try to talk your way out. What you say will change how people see Alex.']
]

export const rainHeartImages = [
  rainHeartSeo.image,
  ...['editions.png', 'locations.jpg', ...chapters.map(([name]) => name + '.jpg')]
    .map(file => new URL(assets + '/' + file, rainHeartSeo.canonical).href)
]

const basePrice = 11.99
const storyPrice = 14.92
const discount = Math.round(100 * (1 - storyPrice / (basePrice + 5.99)))
export const editions = [
  { title: 'RAIN HEART', price: basePrice.toFixed(2) },
  { title: 'RAIN HEART – Story Richer Edition', price: storyPrice.toFixed(2) }
]

export function gameSchema(url, description) {
  return {
    '@context': 'https://schema.org',
    ...games[0], url, description,
    image: rainHeartImages,
    gamePlatform: ['PC', 'Xbox'],
    offers: editions.map(({ title, price }) => ({
      '@type': 'Offer', name: title, price, priceCurrency: 'USD', url: url + '#buy'
    }))
  }
}

function contents(richer) {
  return `<strong>Base game</strong>
        ${richer ? `<strong>Fan Pack included</strong>
        <ul>
          <li><b>Original soundtrack</b><span>Includes high-quality audio.</span></li>
          <li><b>Desktop wallpapers</b><span>Still and animated designs.</span></li>
          <li><b>The Art of RAIN HEART</b><span>A digital art book.</span></li>
        </ul>` : ''}`
}

function footage(name) {
  return `<video muted playsinline loop preload="none" aria-hidden="true" poster="${assets}/${name}.jpg" src="${assets}/${name}.mp4"></video>`
}

function edition(richer) {
  const id = richer ? 'story' : 'base'
  const { title, price } = editions[Number(richer)]
  return `<article class="rh-edition rh-${id}">
    <h3>${title}</h3>
    <div class="rh-box">
      <div class="rh-cover" aria-hidden="true"></div>
      <div class="rh-contents" id="contents-${id}">
        ${contents(richer)}
      </div>
    </div>
    <button class="rh-details" type="button" aria-controls="contents-${id}" aria-expanded="false">Edition details</button>
    <div class="rh-actions">
      <span class="rh-price">${richer ? `<small>−${discount}%</small>` : ''}$${price}</span>
      <div class="rh-platforms">
        <button type="button" aria-expanded="false" aria-controls="stores-${id}">Wishlist</button>
        <div class="rh-stores" hidden id="stores-${id}">
          <a target="_blank" rel="noopener" href="${steam}"><img src="${assets}/steam.png" alt="Steam"></a>
          <button type="button" disabled><img src="${assets}/XBOX_Logo.png" alt="XBOX"></button>
          <button type="button" disabled><img src="${assets}/XBOX_on_PC.png" alt="XBOX ON PC"></button>
        </div>
      </div>
    </div>
  </article>`
}

import { connectEntry } from './connect.js'
export const rainHeartHeader = `<header class="rh-header" data-header>
    <div class="rh-studio"><a href="/" data-route><img src="${assets}/studio.png" alt="Flat Reality"></a><a href="/" data-route>Back to website</a>${connectEntry()}</div>
    <nav>
      <a href="#top" class="rh-logo"><img src="${assets}/Logo.png" alt="RAIN HEART"></a>
      <a href="#about">About the game</a><a href="#buy">Buy</a><a href="#news">News</a>
    </nav>
  </header>`

const connectNote = `<small>Flat Reality Connect is an optional service across games. It isn’t a launcher, and you can play without it. Use one Microsoft account for XBOX to sync saves across supported platforms and access extra benefits.</small>`

export function rainHeartStatic(news) {
  return `<main class="rh-static">
    <a href="/">Back to website</a>
    <h1>RAIN HEART</h1>
    <img src="${new URL(rainHeartSeo.image).pathname}" alt="${rainHeartSeo.imageAlt}" width="${rainHeartSeo.imageWidth}" height="${rainHeartSeo.imageHeight}">
    <p>${rainHeartSeo.description}</p>
    <a href="#buy">Add to Wishlist</a>
    <section id="about">
      <h2>Sometimes the storm begins within.</h2>
      ${chapters.map(([name, title, copy]) => `<article><h3>${title}</h3><p>${copy}</p>
        <img src="${assets}/${name}.jpg" alt="RAIN HEART — ${title}" loading="lazy"></article>`).join('')}
      <a href="https://www.youtube.com/watch?v=RzuPl-o7KOg">Reveal Trailer</a>
    </section>
    <section id="buy">
      <h2>Choose your edition</h2>
      <img src="${assets}/editions.png" alt="RAIN HEART / Story Richer Edition" loading="lazy">
      ${editions.map(({ title, price }, i) => `<article><h3>${title} · $${price} USD${i ? ` (−${discount}%)` : ''}</h3>${contents(i > 0)}</article>`).join('')}
      <p>Prices vary by region and platform.</p>
      <p>Steam · Xbox · Xbox on PC</p><a href="${steam}">Add to Wishlist on Steam</a>
    </section>
    <aside><h2>Flat Reality Connect</h2>${connectNote}</aside>
    <section id="news"><h2>News</h2>${news}</section>
  </main>`
}

export function rainHeartBody(news) {
  return `<div class="rh-game">
    <div class="rh-hero">
      ${footage('locations')}
      <h1 class="rh-logo"><img src="${assets}/WhiteLogo.png" alt="RAIN HEART"></h1>
      <a href="#buy" class="rh-wish">Add to Wishlist</a>
    </div>
    <section class="rh-about" id="about">
      <h2>Sometimes the storm begins within.</h2>
      ${chapters.map(([name, title, copy]) => `<article>${footage(name)}<div><h3>${title}</h3><p>${copy}</p></div></article>`).join('')}
      <iframe class="rh-trailer" src="https://www.youtube-nocookie.com/embed/RzuPl-o7KOg"
        title="RAIN HEART — Reveal Trailer" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
    </section>
    <section class="rh-buy" id="buy">
      <h2>Choose your edition</h2>
      <div class="rh-editions">${edition(false)}${edition(true)}</div>
      <p>Prices vary by region and platform.</p>
    </section>
  </div>
  <aside class="rh-connect">
    <div><img src="${assets}/ConnectLogo.png" alt="Flat Reality Connect"></div>
    <p><img src="${assets}/CloudSavesIcon.png" alt="">Cloud syncing across supported devices.</p>
    <p><img src="${assets}/AchievementsIcon.png" alt="">Synchronizing your achievements.</p>
    <p><img src="${assets}/SpecialOffersIcon.png" alt="">Flat Reality Connect™ cross game bonus content.</p>
    ${connectNote}
  </aside>
  <div id="news">${news}</div>`
}

export function bindRainHeart(signal) {
  const header = document.querySelector('.rh-header')
  document.querySelector('.rainheart').addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]')
    if (!link || !link.matches('.rh-header a, .rh-wish') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const section = document.getElementById(link.hash.slice(1))
    if (!section) return
    event.preventDefault()
    if (location.hash !== link.hash) history.pushState({}, '', link.hash)
    const returning = section.getBoundingClientRect().top < 0
    const top = scrollY + section.getBoundingClientRect().top - (returning ? header.offsetHeight : 0)
    window.scrollTo({ top, behavior: reduced.matches ? 'instant' : 'smooth' })
  }, { signal })

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting && !reduced.matches) target.play().catch(() => {})
      else target.pause()
    }
  })
  const videos = document.querySelectorAll('.rh-game video')
  const observeVideos = () => {
    observer.disconnect()
    videos.forEach(video => observer.observe(video))
  }
  observeVideos()
  reduced.addEventListener('change', observeVideos, { signal })
  signal.addEventListener('abort', () => observer.disconnect())

  for (const card of document.querySelectorAll('.rh-edition')) {
    const details = card.querySelector('.rh-details')
    const platforms = card.querySelector('.rh-platforms')
    const trigger = platforms.querySelector('button')
    const stores = platforms.querySelector('.rh-stores')
    const showStores = open => {
      if (open) stores.classList.toggle('below', innerHeight - trigger.getBoundingClientRect().bottom >= 190)
      trigger.setAttribute('aria-expanded', String(open))
      stores.hidden = !open
    }
    const showDetails = open => {
      card.classList.toggle('is-open', open)
      details.setAttribute('aria-expanded', String(open))
    }
    details.onclick = () => showDetails(!card.classList.contains('is-open'))
    card.querySelector('.rh-box').onclick = () => {
      if (details.offsetWidth) details.click()
    }
    platforms.onpointerenter = event => {
      if (event.pointerType === 'mouse') showStores(true)
    }
    platforms.onpointerleave = event => {
      if (event.pointerType === 'mouse' && !stores.contains(document.activeElement)) showStores(false)
    }
    trigger.onclick = event => showStores(event.pointerType === 'mouse' || stores.hidden)
    platforms.onfocusout = event => {
      if (!platforms.contains(event.relatedTarget)) showStores(false)
    }
    document.addEventListener('pointerdown', event => {
      if (!platforms.contains(event.target)) showStores(false)
    }, { signal })
    card.onkeydown = event => {
      if (event.key !== 'Escape') return
      if (!stores.hidden) trigger.focus()
      showStores(false)
      showDetails(false)
    }
  }
}
