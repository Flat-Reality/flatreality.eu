import { currentLanguage } from './locale-browser.js'
import { localPath, translate } from './locale.js'
import { SUPABASE_URL } from './lib/supabase-config.js'

const endpoint = `${SUPABASE_URL}/functions/v1/channel-newsletter`
const actionLabels = { confirm: 'Confirm subscription', unsubscribe: 'Unsubscribe' }
const failures = {
  unavailable: 'Subscriptions are temporarily unavailable.',
  invalid_request: 'Enter a valid email address and tick the consent box.',
  rate_limit: 'Please try again in a minute.',
  expired: 'This link has expired. You can subscribe again from the Channel page.',
}

function message(text) {
  return currentLanguage() === 'es' ? translate(text) : text
}

export const channelNewsletterForm = () => `<section class="channel-newsletter" aria-labelledby="newsletter-title">
  <div><h2 id="newsletter-title">Get new posts by email</h2><p>New announcements and stories from Flat Reality Channel, straight to your inbox.</p></div>
  <form data-newsletter-form>
    <label for="newsletter-email">Email address</label>
    <div class="channel-newsletter__row">
      <input id="newsletter-email" name="email" type="email" autocomplete="email" maxlength="254" required>
      <button class="outline" type="submit" disabled>Subscribe</button>
    </div>
    <label class="channel-newsletter__consent"><input name="consent" type="checkbox" required>
      <span>I agree to receive Flat Reality Channel emails and have read the <a href="/privacy/" data-route>Privacy Policy</a>.</span>
    </label>
    <input name="website" type="text" tabindex="-1" autocomplete="off" hidden>
    <output role="status" data-newsletter-status></output>
  </form>
</section>`

async function request(path = '', init) {
  const response = await fetch(endpoint + path, { ...init, signal: AbortSignal.timeout(12000) })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error)
  return data
}

export async function bindNewsletterForm() {
  const form = document.querySelector('[data-newsletter-form]')
  if (!form) return
  const output = form.querySelector('output')
  const submit = form.querySelector('button')
  form.addEventListener('submit', async event => {
    event.preventDefault()
    submit.disabled = true
    output.textContent = ''
    try {
      await request('', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.elements.email.value,
          consent: form.elements.consent.checked,
          website: form.elements.website.value,
          locale: currentLanguage(),
        }),
      })
      form.reset()
      output.textContent = message('Check your inbox for a confirmation link if this address still needs to be confirmed.')
    } catch (error) {
      output.textContent = message(failures[error.message] || failures.unavailable)
    } finally {
      submit.disabled = false
    }
  })
  const status = await request().catch(() => ({ available: false }))
  submit.disabled = !status.available
  if (!status.available) output.textContent = message(failures.unavailable)
}

export function newsletterActionBody() {
  return `<section class="channel-newsletter channel-newsletter--action">
    <div><h1 data-newsletter-title>Flat Reality Channel newsletter</h1>
      <p role="status" data-newsletter-status></p>
      <button class="outline" type="button" data-newsletter-action hidden></button>
      <a href="${localPath('/channel/', currentLanguage())}" data-route>Back to Flat Reality Channel</a>
    </div>
  </section>`
}

export function bindNewsletterAction() {
  const params = new URLSearchParams(location.hash.slice(1))
  const action = params.get('action')
  const token = params.get('token') || ''
  const status = document.querySelector('[data-newsletter-status]')
  const button = document.querySelector('[data-newsletter-action]')
  if (!['confirm', 'unsubscribe'].includes(action) || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(token)) {
    status.textContent = message('Open the link from your newsletter email to continue.')
    return
  }
  button.textContent = message(actionLabels[action])
  button.hidden = false
  button.onclick = async () => {
    button.disabled = true
    status.textContent = ''
    try {
      await request(`/${action}?token=${encodeURIComponent(token)}`, { method: 'POST' })
      status.textContent = message(action === 'confirm' ? 'Your subscription is confirmed.' : 'You’re unsubscribed.')
      button.hidden = true
      history.replaceState(history.state, '', location.pathname + location.search)
    } catch (error) {
      status.textContent = message(failures[error.message] || failures.unavailable)
      button.disabled = false
    }
  }
}
