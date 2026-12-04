import { studioGameCards } from './studio-game-cards.js'

const origin = 'https://flatreality.eu'
const media = '/assets/phantom-ui'
const assetStore = 'https://assetstore.unity.com'
const logo = '/assets/icons/PhantomUIIcon.png'
const trailerId = 'oKOhKVeO8F0'
const trailer = 'https://youtu.be/oKOhKVeO8F0?si=1GU_oChwZSaPqp78'
const purchase = 'Purchase on Unity Asset Store'
const standardLicense = 'Extension Asset · Standard Unity Asset Store EULA'
const allPipelines = 'Built-in, URP and HDRP'

export const phantomUiPath = '/partners/tech/phantomui/'

export const phantomTools = [
  {
    id: 'pixel-editor',
    name: 'Pixel Editor',
    tagline: 'Keep pixel edits inside Unity.',
    description: 'Open sprites, sprite sheets and textures directly in the Unity Editor. Paint with a brush, fill an area, erase pixels or sample colors from the original art.',
    example: 'Recolor a pickup icon or clean up a sprite sheet without interrupting your work in the scene.',
    steps: [
      ['Select', 'Open a texture from the Inspector or the Assets menu.'],
      ['Paint', 'Choose a cell size, sample a color and edit on the pixel grid.'],
      ['Save', 'Overwrite the PNG or save a copy. Unity reimports the result automatically.'],
    ],
    image: `${media}/pixel-editor-workspace.jpg`,
    imageHeight: 800,
    imageCaption: 'The Pixel Editor workspace in Unity.',
    store: `${assetStore}/packages/tools/painting/phantom-ui-pixel-editor-select-paint-save-never-leave-editor-414342`,
    unity: '6000.6.0f1',
    pipelines: allPipelines,
    requirements: 'Unity Editor extension. No third-party runtime dependencies.',
  },
  {
    id: 'dialogue-system',
    name: 'Dialogue System',
    tagline: 'Give every line its own pace.',
    description: 'Build dialogue with TextMeshPro, typewriter text, character portraits and sound. Keep lines in reusable ScriptableObjects and use Unity Localization for translated dialogue.',
    example: 'Give a horror encounter a voice by revealing a warning line by line, pairing it with the speaker’s portrait and switching the text with the player’s language.',
    image: `${media}/dialogue-system.jpg`,
    imageHeight: 675,
    imageCaption: 'A dialogue scene with a character portrait and on-screen text.',
    store: `${assetStore}/packages/tools/gui/phantom-ui-dialogue-system-lightweight-tmp-narrative-framework-275199`,
    unity: '6000.0.34f1',
    pipelines: 'Built-in and URP. HDRP is listed as incompatible.',
    requirements: 'TextMeshPro and Unity Localization support. No third-party dependencies included.',
  },
  {
    id: 'game-intro',
    name: 'Game Intro',
    tagline: 'Set the mood before the menu.',
    description: 'Play a skippable intro after the Unity splash screen. Add it to your existing startup scene and set when it plays and how players can skip it.',
    steps: [
      ['Video', 'Play a studio bumper and continue when the clip ends.'],
      ['GIF', 'Show an animated logo or a short pixel-art loop for a set duration.'],
      ['Still image', 'Hold a title card or studio credit on screen before continuing.'],
    ],
    image: `${media}/game-intro.jpg`,
    imageHeight: 800,
    imageCaption: 'The Game Intro setup wizard in Unity.',
    store: `${assetStore}/packages/tools/gui/phantom-ui-game-intro-video-gif-image-intro-tool-408310`,
    unity: '6000.6.0f1',
    pipelines: allPipelines,
    requirements: 'Unity Input System, Unity UI and TextMeshPro.',
  },
]

const [pixelEditor, dialogue] = phantomTools
export const phantomTechnologyCards = [
  { title: dialogue.name, href: `${phantomUiPath}#${dialogue.id}`, image: dialogue.image, preview: true },
  { title: 'Phantom UI', href: phantomUiPath },
  { title: pixelEditor.name, href: `${phantomUiPath}#${pixelEditor.id}`, image: `${media}/pixel-editor-cover.jpg` },
]

export const phantomUiSeo = {
  title: 'Phantom UI - Unity Tools for Pixel Art and Horror | Flat Reality Partners',
  description: 'Build pixel-art and horror games faster in Unity with Phantom UI. Explore Pixel Editor, Dialogue System and Game Intro from Flat Reality Partners.',
  canonical: origin + phantomUiPath,
  image: `${origin}${media}/dialogue-system-cover.jpg`,
  imageAlt: 'Phantom UI Dialogue System',
}

function toolSection(tool) {
  return `<section class="phantom-tool" id="${tool.id}" aria-labelledby="${tool.id}-title">
    <div class="phantom-tool__layout">
      <div class="phantom-tool__copy">
        <h2 id="${tool.id}-title">${tool.name}</h2>
        <p class="phantom-tool__tagline">${tool.tagline}</p>
        <p>${tool.description}</p>
        ${tool.example ? `<p>${tool.example}</p>` : ''}
        <div class="phantom-tool__actions">
          <a class="outline" href="${tool.store}">${purchase}</a>
          ${tool === dialogue ? `<a class="phantom-text-link" href="${trailer}">Watch the trailer</a>` : ''}
        </div>
      </div>
      <figure class="phantom-tool__media">
        <img src="${tool.image}" width="1200" height="${tool.imageHeight}" alt="" loading="lazy" decoding="async">
        <figcaption>${tool.imageCaption}</figcaption>
      </figure>
    </div>
    ${tool.steps ? `<ol class="phantom-tool__steps">${tool.steps.map(([title, detail]) =>
      `<li><h3>${title}</h3><p>${detail}</p></li>`).join('')}</ol>` : ''}
    <dl class="phantom-tool__specs">
      <div><dt>Unity version in Asset Store</dt><dd>${tool.unity}</dd></div>
      <div><dt>Render pipelines</dt><dd>${tool.pipelines}</dd></div>
      <div><dt>Requirements</dt><dd>${tool.requirements}</dd></div>
      <div><dt>License</dt><dd>${standardLicense}</dd></div>
    </dl>
  </section>`
}

export function phantomUiBody() {
  return `<section class="phantom-hero">
    <div class="phantom-hero__copy">
      <h1>Phantom UI</h1>
      <p>Build pixel-art and horror games faster in Unity.</p>
      <a class="outline" href="#tools">Explore the tools</a>
    </div>
    <div class="phantom-hero__visual phantom-graphite">
      <img src="${logo}" width="176" height="176" alt="">
      <nav aria-label="Phantom UI tools">
        ${phantomTools.map(tool => `<a href="#${tool.id}">${tool.name}<span aria-hidden="true">↓</span></a>`).join('')}
      </nav>
    </div>
  </section>
  <div class="phantom-catalog" id="tools">
    ${phantomTools.map(toolSection).join('')}
  </div>
  <section class="phantom-games" aria-labelledby="phantom-games-title">
    <h2 id="phantom-games-title">Used in</h2>
    <div class="phantom-games__grid">${studioGameCards(['rainheart', 'the-nick'])}</div>
  </section>
  <section class="phantom-resources" aria-labelledby="phantom-resources-title">
    <h2 id="phantom-resources-title">Setup and support</h2>
    <div>
      <a class="phantom-text-link" href="${assetStore}/publishers/96257">Flat Reality Partners on Unity Asset Store</a>
      <a class="phantom-text-link" href="https://unity.com/download">Download Unity Hub</a>
      <a class="phantom-text-link" href="https://docs.unity.com/en-us/engine/6000.3/manual/packages-list/managing-packages-window/upm-ui-actions-ap/upm-ui-import">Unity’s package import guide</a>
      <a class="phantom-text-link" href="mailto:support@flatreality.eu">Contact support</a>
    </div>
  </section>`
}

export function bindPhantomPreview(translate, signal) {
  const preview = document.querySelector('[data-phantom-preview]')
  const toggle = document.querySelector('[data-phantom-preview-toggle]')
  if (!preview || !toggle) return

  function setPlaying(playing) {
    if (playing && !preview.querySelector('iframe')) {
      const frame = document.createElement('iframe')
      frame.title = translate('Dialogue System trailer')
      frame.loading = 'lazy'
      frame.allow = 'autoplay; encrypted-media'
      frame.referrerPolicy = 'strict-origin-when-cross-origin'
      frame.src = `https://www.youtube-nocookie.com/embed/${trailerId}?autoplay=1&mute=1&loop=1&playlist=${trailerId}&controls=0&playsinline=1`
      preview.append(frame)
    } else if (!playing) {
      preview.querySelector('iframe')?.remove()
    }
    toggle.textContent = translate(playing ? 'Pause preview' : 'Play preview')
  }

  if (toggle.hidden) {
    setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    toggle.hidden = false
  }
  toggle.addEventListener('click', () => setPlaying(!preview.querySelector('iframe')), { signal })
}
