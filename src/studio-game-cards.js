const A = '/assets'
const ext = `<span class="ext" aria-hidden="true"><img src="${A}/icons/LinkIcon.png" alt=""></span>`

const cards = {
  'the-nick': `<a class="game-card" href="https://thenick.flatreality.eu" target="_blank"><video autoplay muted loop playsinline poster="${A}/images/TheNickCover.jpeg"><source src="${A}/videos/TheNick.MP4" type="video/mp4"></video><span class="platforms"><img src="${A}/icons/windows-white-icon 1.png"><img src="${A}/icons/SteamDeckLightIcon.png"><img src="${A}/icons/AppleLightIcon.png"></span><strong>The Nick (Legacy) ${ext}</strong></a>`,
  rainheart: `<a class="game-card" href="https://store.steampowered.com/app/4397540/RAIN_HEART/" target="_blank"><img src="${A}/images/RAINHEARTCover.jpg" alt="RAIN HEART"><span class="platforms platforms--rain"><img src="${A}/icons/windows-white-icon 1.png" alt="Windows"><img src="${A}/icons/SteamDeckLightIcon.png" alt="Steam Deck"><img src="${A}/icons/AppleLightIcon.png" alt="macOS"><img class="platform-icon--xbox" src="${A}/icons/XboxBlackIcon.png" alt="XBOX"></span><b class="coming">Coming In 2027</b><strong>RAIN HEART ${ext}</strong></a>`,
}

export function studioGameCards(order = ['the-nick', 'rainheart']) {
  return order.map(id => cards[id]).join('')
}
