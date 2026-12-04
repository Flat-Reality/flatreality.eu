import { studioGameCards } from './studio-game-cards.js'
import { linkIcon } from './site-icons.js'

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
    tagline: 'Every pixel, right in Unity.',
    description: 'Recolor a pickup icon, touch up a sprite sheet or paint directly on a texture in the Unity Editor.',
    steps: [
      ['Select', 'Open a texture from the Inspector.'],
      ['Paint', 'Brush, fill or erase on the pixel grid.'],
      ['Save', 'Update the PNG or save a copy.'],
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
    tagline: 'Give the silence a voice.',
    description: 'Reveal a warning piece by piece with a typewriter effect, a character portrait and TextMeshPro. Use Unity Localization to deliver it in the player’s language.',
    image: `${media}/dialogue-system.jpg`,
    screenshots: [
      [`${media}/dialogue-system.jpg`, 'Character portraits'],
      [`${media}/dialogue-system-scene.jpg`, 'Custom dialogue panels'],
      [`${media}/dialogue-system-interface.jpg`, 'Pixel-art dialogue'],
    ],
    store: `${assetStore}/packages/tools/gui/phantom-ui-dialogue-system-lightweight-tmp-narrative-framework-275199`,
    unity: '6000.0.34f1',
    pipelines: 'Built-in and URP. HDRP is listed as incompatible.',
    requirements: 'TextMeshPro and Unity Localization support. No third-party dependencies included.',
  },
  {
    id: 'game-intro',
    name: 'Game Intro',
    tagline: 'Set the tone before the menu.',
    description: 'Add a skippable intro to your startup scene and play it after the Unity splash screen.',
    steps: [
      ['Video', 'Play a studio bumper.'],
      ['GIF', 'Loop a pixel-art logo.'],
      ['Still image', 'Hold a title card.'],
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

function dialogueGallery(tool) {
  return `<div class="phantom-tool__gallery">
    <a class="phantom-media-card" href="${trailer}">
      <img src="${phantomUiSeo.image.slice(origin.length)}" alt="" loading="lazy" decoding="async">
      <strong>Watch the trailer ${linkIcon}</strong>
    </a>
    ${tool.screenshots.map(([src, caption]) => `<figure class="phantom-media-card">
      <img src="${src}" alt="" loading="lazy" decoding="async">
      <figcaption>${caption}</figcaption>
    </figure>`).join('')}
  </div>`
}

function toolSection(tool) {
  const stepsTag = tool.id === 'pixel-editor' ? 'ol' : 'ul'
  return `<section class="phantom-tool phantom-tool--${tool.id}" id="${tool.id}" aria-labelledby="${tool.id}-title">
    <div class="phantom-tool__layout">
      <header class="phantom-tool__copy">
        <div>
          <h2 id="${tool.id}-title">${tool.name}</h2>
          <p class="phantom-tool__tagline">${tool.tagline}</p>
        </div>
        <div>
          <p class="phantom-tool__description">${tool.description}</p>
          <div class="phantom-tool__actions">
            <a class="outline" href="${tool.store}"><span>${purchase}</span>${linkIcon}</a>
          </div>
        </div>
      </header>
      ${tool.screenshots ? dialogueGallery(tool) : `<figure class="phantom-tool__media">
        <img src="${tool.image}" width="1200" height="${tool.imageHeight}" alt="" loading="lazy" decoding="async">
        <figcaption>${tool.imageCaption}</figcaption>
      </figure>`}
    </div>
    ${tool.steps ? `<${stepsTag} class="phantom-tool__steps">${tool.steps.map(([title, detail]) =>
      `<li><h3>${title}</h3><p>${detail}</p></li>`).join('')}</${stepsTag}>` : ''}
    <details class="phantom-tool__details">
      <summary>Compatibility and requirements</summary>
      <dl class="phantom-tool__specs">
        <div><dt>Unity version in Asset Store</dt><dd>${tool.unity}</dd></div>
        <div><dt>Render pipelines</dt><dd>${tool.pipelines}</dd></div>
        <div><dt>Requirements</dt><dd>${tool.requirements}</dd></div>
        <div><dt>License</dt><dd>${standardLicense}</dd></div>
      </dl>
    </details>
  </section>`
}

export function phantomUiBody() {
  return `<section class="partners-hero phantom-hero">
    <div class="partners-hero-copy">
      <h1><img src="${logo}" width="176" height="176" alt=""><span>Phantom UI</span></h1>
      <p>Build pixel-art and horror games faster in Unity.</p>
      <a class="outline outline--white" href="#tools"><span>Explore the tools</span>${linkIcon}</a>
    </div>
    <nav aria-label="Phantom UI tools">
      ${phantomTools.map(tool => `<a href="#${tool.id}">${tool.name} ${linkIcon}</a>`).join('')}
    </nav>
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
      <a class="phantom-text-link" href="${assetStore}/publishers/96257"><span>Flat Reality Partners on Unity Asset Store</span>${linkIcon}</a>
      <a class="phantom-text-link" href="https://unity.com/download"><span>Download Unity Hub</span>${linkIcon}</a>
      <a class="phantom-text-link" href="https://docs.unity.com/en-us/engine/6000.3/manual/packages-list/managing-packages-window/upm-ui-actions-ap/upm-ui-import"><span>Unity’s package import guide</span>${linkIcon}</a>
      <a class="phantom-text-link" href="mailto:support@flatreality.eu"><span>Contact support</span>${linkIcon}</a>
    </div>
  </section>`
}

export function bindPhantomPreview(translate) {
  const preview = document.querySelector('[data-phantom-preview]')
  if (!preview || preview.querySelector('iframe') || matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const frame = document.createElement('iframe')
  frame.title = translate('Dialogue System trailer')
  frame.tabIndex = -1
  frame.loading = 'lazy'
  frame.allow = 'autoplay; encrypted-media'
  frame.referrerPolicy = 'strict-origin-when-cross-origin'
  frame.src = `https://www.youtube-nocookie.com/embed/${trailerId}?autoplay=1&mute=1&loop=1&playlist=${trailerId}&controls=0&playsinline=1&disablekb=1`
  preview.append(frame)
}
