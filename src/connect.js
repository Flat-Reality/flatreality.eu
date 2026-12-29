import { createElement, House, Boxes, CircleUserRound, Cloud, ChevronRight, Copy, Mail, LogOut, ArrowUpRight, Gamepad2, KeyRound } from 'lucide'
import { SUPABASE_URL } from './lib/supabase-config.js'
import { currentLanguage, localize } from './locale-browser.js'
import { translate } from './locale.js'

const icon = glyph => createElement(glyph, { 'aria-hidden': 'true', 'stroke-width': '1.7' }).outerHTML
const legal = `<p class="cx-legal"><span>By continuing, you agree to the</span>
  <a href="/privacy/#connect" target="_blank" rel="noopener">Flat Reality Connect Privacy Policy</a>
  <span>and</span> <a href="https://www.microsoft.com/servicesagreement/" target="_blank" rel="noopener noreferrer">Xbox Terms of Use</a>.</p>`
const signup = '<a href="https://signup.live.com/" target="_blank" rel="noopener noreferrer">Sign Up</a>'
const login = 'href="/connect/" data-connect-login'
const logo = '/assets/logos/StudioLogo.png'
const games = {
  '1C552E': { name: 'RAIN HEART', url: '/games/rainheart/', cover: '/assets/rainheart/library.png' },
  '431DE': { name: 'The Nick', url: 'https://thenick.flatreality.eu/' }
}
const storageKey = 'fr-connect-attempt'
const callback = 'https://flatreality.eu/connect/'
const encode = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
const random = () => encode(crypto.getRandomValues(new Uint8Array(32)))

export const connectMobileLink = `<a ${login}>Connect</a>`

export function connectEntry() {
  return `<a class="cx-entry cx-link" data-menu="connect" ${login}>Connect</a>
    <div class="mega cx-menu" data-mega="connect">
      <small>Connect</small><a ${login}>Log In</a>${signup}${legal}
    </div>`
}

async function startLogin(language = currentLanguage()) {
  if (location.origin !== 'https://flatreality.eu') {
    location.assign(callback + '?login=' + currentLanguage())
    return
  }
  const state = random()
  const verifier = random()
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  sessionStorage.setItem(storageKey, JSON.stringify({ state, verifier, language, time: Date.now() }))
  const params = new URLSearchParams({
    client_id: '24aa6422-80a6-40e3-a6d1-5dff94d66755', redirect_uri: callback, response_type: 'code',
    response_mode: 'fragment', scope: 'xboxlive.signin', prompt: 'select_account', state,
    code_challenge_method: 'S256', code_challenge: encode(new Uint8Array(hash))
  })
  location.assign('https://login.microsoftonline.com/consumers/oauth2/v2.0/authorize?' + params)
}

export function bindConnectLinks(signal) {
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-connect-login]') || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    startLogin().catch(() => {
      location.assign('/connect/#storage')
      if (location.hash === '#storage') location.reload()
    })
  }, { signal })
}

const nav = [['home', House, 'Home'], ['inventory', Boxes, 'Inventory'], ['account', CircleUserRound, 'About account']]
export function connectPage() {
  return `<div class="site cx">
    <header class="header cx-header" data-header>
      <a class="brand" href="/connect/"><span class="brand-glow"><img src="${logo}" alt=""></span><span>Flat Reality <i></i> Connect</span></a>
      <a class="cx-link" href="/">Back to website</a>
    </header>
    <main class="cx-layout cx-locked">
      <div class="cx-content" aria-live="polite"></div>
    </main>
  </div>`
}

function banner(player, status) {
  return `<div class="cx-glass cx-player">
    <div class="cx-art"><img src="${logo}" alt=""></div>
    <img class="cx-avatar" src="${logo}" alt="" referrerpolicy="no-referrer">
    <div class="cx-identity">
      ${player ? `<div><h1 data-player-value data-name></h1><span data-badges></span></div><p data-player-value data-mail></p>` :
        `<h1>Flat Reality Connect</h1><p>${status || 'Sign in with Xbox to see your games and rewards.'}</p>`}
    </div>
    ${player ? `<a class="cx-xbox" href="https://www.xbox.com/user/profile" target="_blank" rel="noopener noreferrer">XBOX Profile ${icon(ChevronRight)}</a>` :
      status === 'Signing in…' ? '' : `<a class="outline outline--white" ${login}>Sign in with Microsoft ${icon(ChevronRight)}</a>`}
    ${player || status === 'Signing in…' ? '' : signup + legal}
  </div>`
}

function library(player) {
  const covers = Object.entries(games).filter(([id, game]) => game.cover && player.games?.includes(id))
  return `<h2>${icon(Cloud)} Cloud saves</h2>
    ${covers.length ? `<div class="cx-library">${covers.map(([, game]) => `
      <a href="${game.url}"><img width="600" height="900" src="${game.cover}" alt=""><b>${game.name} ${icon(ArrowUpRight)}</b></a>`).join('')}</div>` :
      `<p>${player.status === 'unavailable' ? 'Game data is unavailable. Try signing in again.' : 'No supported games linked yet.'}</p>`}`
}

function inventory(player) {
  const items = player?.items || []
  const cells = (Math.floor(items.length / 5) + 1) * 5
  return `<h2>${icon(Boxes)} Inventory</h2>
    <div class="cx-grid">${Array.from({ length: cells }, (_, i) =>
      `<div class="cx-glass">${items[i] ? `${icon(KeyRound)}<span data-player-value></span>` : ''}</div>`).join('')}</div>
    ${items.length ? '' : `<p>${player.items ? 'Your inventory is empty.' : 'Inventory is unavailable.'}</p>`}`
}

function about(player) {
  const connected = (player?.games || []).map(id => games[id]).filter(Boolean)
  const unavailable = player?.status === 'unavailable' ? 'Game data is unavailable. Try signing in again.' : 'No supported games linked yet.'
  return `<div class="cx-cards">
    <div class="cx-glass"><h2>${icon(CircleUserRound)} Master ID</h2>
      ${player?.masterId ? '<strong data-master data-player-value></strong>' : `<p>${unavailable}</p>`}
    </div>
    <div class="cx-glass"><h2>${icon(Gamepad2)} Connected games</h2>
      ${connected.map(game => `<a href="${game.url}">${game.name} ${icon(ArrowUpRight)}</a>`).join('') || `<p>${unavailable}</p>`}
    </div>
    <div class="cx-glass"><h2>${icon(Mail)} Support</h2>
      <a href="mailto:support@flatreality.eu">support@flatreality.eu ${icon(ArrowUpRight)}</a>
      <button data-copy>${icon(Copy)}<span>Copy support details</span></button>
    </div>
  </div>`
}

function populate(root, player) {
  const put = (selector, value) => {
    const node = root.querySelector(selector)
    if (node) node.textContent = value || ''
  }
  put('[data-name]', player.gamertag)
  put('[data-mail]', player.email)
  put('[data-master]', player.masterId)
  if (player.avatar?.startsWith('https://')) {
    root.querySelectorAll('.cx-avatar, .cx-art img').forEach(image => {
      image.referrerPolicy = 'no-referrer'
      image.onerror = () => { image.onerror = null; image.src = logo }
      image.src = player.avatar
    })
  }
  root.querySelectorAll('.cx-grid span').forEach((label, index) => {
    const item = player.items[index]
    label.textContent = item.name + (item.quantity > 1 ? ' ×' + item.quantity : '')
  })
  const copy = root.querySelector('[data-copy]')
  if (copy) copy.onclick = async () => {
    const details = ['Flat Reality Connect', 'Gamertag: ' + player.gamertag]
    if (player.masterId) details.push('Master ID: ' + player.masterId)
    for (const id of player.games || []) if (games[id]) details.push(games[id].name)
    let message = 'Copied'
    try { await navigator.clipboard.writeText(details.join('\n')) } catch { message = 'Could not copy' }
    copy.querySelector('span').textContent = currentLanguage() === 'es' ? translate(message) : message
  }
}

export async function initConnect() {
  const root = document.querySelector('.cx-content')
  const layout = root.parentElement
  let tab = 'home'
  let player = null
  let status = ''
  function show() {
    layout.classList.toggle('cx-locked', !player)
    if (!player) {
      layout.querySelector('.cx-nav')?.remove()
      root.innerHTML = banner(null, status)
      localize(root)
      return
    }
    if (!layout.querySelector('.cx-nav')) {
      layout.insertAdjacentHTML('afterbegin', `<nav class="cx-glass cx-nav" aria-label="Connect">
        ${nav.map(([key, glyph, label]) => `<button data-tab="${key}">${icon(glyph)}${label}</button>`).join('')}
        <button hidden disabled>Subscriptions</button>
      </nav>`)
      localize(layout.querySelector('.cx-nav'))
    }
    layout.querySelectorAll('[data-tab]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.tab === tab))
      button.onclick = () => { tab = button.dataset.tab; show() }
    })
    const content = tab === 'home' ? library(player) : tab === 'inventory' ? inventory(player) : about(player)
    root.innerHTML = (tab === 'home' ? banner(player, '') : '') + content +
      `<button class="cx-logout">${icon(LogOut)} Log out</button>`
    populate(root, player)
    root.querySelector('.cx-logout').onclick = () => { player = null; tab = 'home'; show() }
    localize(root)
  }
  addEventListener('pagehide', () => { player = null; show() }, { once: true })
  const params = new URLSearchParams(location.hash.slice(1))
  const auto = new URLSearchParams(location.search).get('login')
  if (location.hash || auto) history.replaceState(null, '', location.pathname)
  if (params.has('storage')) status = 'Allow session storage to sign in.'
  if (auto || params.has('code') || params.has('error')) {
    status = 'Signing in…'
    show()
    try {
      if (auto) {
        return await startLogin(auto === 'es' ? 'es' : 'en')
      }
      const attempt = JSON.parse(sessionStorage.getItem(storageKey))
      sessionStorage.removeItem(storageKey)
      if (!attempt || params.get('state') !== attempt.state || Date.now() - attempt.time > 600000) throw new Error()
      if (attempt.language === 'es') {
        history.replaceState(null, '', '/es/connect/')
        document.documentElement.lang = 'es'
        localize(document.querySelector('.cx'))
      }
      if (!params.get('code')) throw new Error()
      const response = await fetch(SUPABASE_URL + '/functions/v1/connect-profile', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit',
        body: JSON.stringify({ code: params.get('code'), verifier: attempt.verifier })
      })
      const data = await response.json()
      if (!response.ok || !data.gamertag) throw new Error(data.error)
      player = data
      status = ''
    } catch (error) {
      status = error.message === 'xbox' ? 'Xbox profile unavailable. Check your Xbox account and try again.' : 'Sign-in did not finish. Please try again.'
    }
  }
  show()
}
