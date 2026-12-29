import "jsr:@supabase/functions-js/edge-runtime.d.ts"

const origin = 'https://flatreality.eu'
const redirect = origin + '/connect/'
const sandbox = 'RETAIL'
const title = '1C552E'
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff'
}
const reply = (data: unknown, status = 200) => Response.json(data, { headers, status })

async function post(url: string, value: object, extra: Record<string, string> = {}) {
  const form = value instanceof URLSearchParams
  const response = await fetch(url, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(9000),
    headers: {
      'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json',
      Accept: 'application/json', ...extra
    },
    body: form ? value : JSON.stringify(value)
  })
  if (!response.ok) throw new Error('Upstream refused the request')
  return await response.json()
}

async function xboxProfile(accessToken: string) {
  const contract = { 'x-xbl-contract-version': '1' }
  const user = await post('https://user.auth.xboxlive.com/user/authenticate', {
    RelyingParty: 'http://auth.xboxlive.com', TokenType: 'JWT',
    Properties: { AuthMethod: 'RPS', SiteName: 'user.auth.xboxlive.com', RpsTicket: 'd=' + accessToken }
  }, contract)
  if (!user.Token) throw new Error()
  const xsts = await post('https://xsts.auth.xboxlive.com/xsts/authorize', {
    RelyingParty: 'http://xboxlive.com', TokenType: 'JWT',
    Properties: { SandboxId: sandbox, UserTokens: [user.Token] }
  }, contract)
  const claims = xsts.DisplayClaims?.xui?.[0]
  if (!claims?.uhs || !xsts.Token) throw new Error()
  const url = 'https://profile.xboxlive.com/users/me/profile/settings?settings=Gamertag,GameDisplayPicRaw'
  const response = await fetch(url, {
    headers: { 'x-xbl-contract-version': '2', Accept: 'application/json',
      Authorization: 'XBL3.0 x=' + claims.uhs + ';' + xsts.Token },
    redirect: 'error', signal: AbortSignal.timeout(8000)
  }).catch(() => null)
  const profile = response?.ok ? (await response.json()).profileUsers?.[0] : null
  if (profile?.id && claims.xid && profile.id !== claims.xid) throw new Error()
  const setting = (id: string) => profile?.settings?.find((s: {id:string}) => s.id === id)?.value
  // Only trust Xbox's direct server responses. Never take an ID from the browser.
  const xuid = profile?.id || claims.xid
  const gamertag = setting('Gamertag') || claims.gtg
  if (typeof xuid !== 'string' || !/^\d{1,20}$/.test(xuid) || !gamertag) throw new Error()
  return { xuid, gamertag, avatar: setting('GameDisplayPicRaw') || null }
}

function inventory(value?: string) {
  if (!value) return []
  const items = JSON.parse(value)
  if (!Array.isArray(items)) throw new Error()
  return items.filter(item => typeof item?.name === 'string').map(item => ({
    name: item.name.slice(0, 100), quantity: Number.isSafeInteger(item.quantity) && item.quantity > 0 ? item.quantity : 1
  }))
}

async function account(xuid: string) {
  const key = Deno.env.get('CONNECT_PLAYFAB_KEY')
  if (!key) throw new Error()
  const pf = async (method: string, data: object) =>
    (await post('https://' + title + '.playfabapi.com/' + method, data, { 'X-SecretKey': key })).data
  const lookup = await pf('Server/GetPlayFabIDsFromXboxLiveIDs', { Sandbox: sandbox, XboxLiveAccountIDs: [xuid] })
  if (!Array.isArray(lookup.Data)) throw new Error()
  const masterId = lookup.Data.find((row: { XboxLiveAccountId:string }) => row.XboxLiveAccountId === xuid)?.PlayFabId
  if (!masterId) return { status: 'unlinked', games: [], items: [] }
  const player = { PlayFabId: masterId }
  const [titles, info, rewards] = await Promise.all([
    pf('Admin/GetPlayedTitleList', player).catch(() => null),
    pf('Server/GetUserAccountInfo', player).catch(() => null),
    pf('Server/GetUserPublisherReadOnlyData', { ...player, Keys: ['connect_inventory'] }).catch(() => null)
  ])
  const games = [title, '431DE'].filter(id => id === title || titles?.TitleIds?.includes(id))
  const email = info?.UserInfo?.PrivateInfo?.Email || null
  let items = null
  try { if (rewards) items = inventory(rewards.Data?.connect_inventory?.Value) } catch { /* malformed publisher record */ }
  return { status: 'linked', masterId, games, email, items }
}

// OAuth authorization code + PKCE authenticates the request instead of a Supabase session.
Deno.serve(async req => {
  if (req.headers.get('origin') !== origin) return reply({}, 403)
  if (req.method === 'OPTIONS') return new Response(null, { headers, status: 204 })
  if (req.method !== 'POST' || !req.headers.get('content-type')?.startsWith('application/json')) return reply({}, 400)
  const secret = Deno.env.get('CONNECT_MICROSOFT_SECRET')
  if (!secret) return reply({ error: 'configuration' }, 503)
  const payload = await req.json().catch(() => null)
  const { code, verifier } = payload || {}
  if (typeof code !== 'string' || !code || code.length > 8192 || typeof verifier !== 'string' ||
      !/^[a-zA-Z0-9_-]{43,128}$/.test(verifier)) return reply({ error: 'request' }, 400)
  let step = 'microsoft'
  try {
    const token = await post('https://login.microsoftonline.com/consumers/oauth2/v2.0/token', new URLSearchParams({
      client_id: '24aa6422-80a6-40e3-a6d1-5dff94d66755', client_secret: secret, redirect_uri: redirect,
      grant_type: 'authorization_code', code, code_verifier: verifier, scope: 'xboxlive.signin'
    }))
    if (!token.access_token) throw new Error()
    step = 'xbox'
    const { xuid, gamertag, avatar } = await xboxProfile(token.access_token)
    const details = await account(xuid).catch(() => ({ status: 'unavailable' }))
    return reply({ gamertag, avatar, ...details })
  } catch {
    return reply({ error: step }, 401)
  }
})
