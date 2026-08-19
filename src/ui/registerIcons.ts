/**
 * Register HugeIcons as Iconify collections.
 *
 * Nuxt UI's `UIcon` (and every component with an `icon` prop) accepts either a
 * renderable component *or* an Iconify name string such as `i-lucide-mic-off`.
 * A number of components in this app were written against Lucide names, but the
 * `@iconify-json/lucide` collection is not installed — so those names resolve
 * to nothing and render blank.
 *
 * Rather than rewrite ~190 call sites, we convert the HugeIcons data used
 * everywhere else in the app into Iconify's format and register it under the
 * `lucide` and `hugeicons` prefixes. Existing `i-lucide-*` strings then render
 * HugeIcons glyphs, keeping one single icon set across the whole UI.
 */
import { addCollection } from '@iconify/vue'
import { lucideIconData, lucideIconNames } from 'src/ui/icons'

/** HugeIcons ships `[tag, attrs][]`; every free icon uses a 24x24 viewBox. */
type HugeIconNode = [string, Record<string, string | number>]

const VIEWBOX = 24

/** Matches the default used by `hugeIcon()` so both render paths look alike. */
const STROKE_WIDTH = 1.8

/** `strokeLinecap` → `stroke-linecap` (SVG attributes are kebab-case). */
function kebab(key: string): string {
  return key.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)
}

function escapeAttr(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/**
 * Convert HugeIcons node data into an Iconify `body` string.
 *
 * HugeIcons' own `<HugeiconsIcon>` wrapper renders the root as
 * `<svg fill="none" color="currentColor">`, so its shape data omits `fill`
 * almost everywhere. Iconify's renderer supplies no such default, which would
 * make every stroke-only path paint as a solid black silhouette — so we add the
 * missing `fill="none"` (and a `stroke` fallback) per node instead.
 */
export function hugeIconToIconifyBody(nodes: HugeIconNode[]): string {
  return nodes
    .map(([tag, attrs]) => {
      const source = attrs ?? {}
      const resolved: Record<string, string | number> = {}

      for (const [key, value] of Object.entries(source)) {
        // `key` is a Vue render hint, not an SVG attribute.
        if (key === 'key') continue
        resolved[kebab(key)] = value
      }

      // Shapes drawn as solid glyphs declare their own fill; everything else is
      // an outline and must be explicitly unfilled.
      if (resolved.fill === undefined) resolved.fill = 'none'
      if (resolved.fill === 'none' && resolved.stroke === undefined) {
        resolved.stroke = 'currentColor'
      }
      // A stroked shape without a width would fall back to SVG's default of 1,
      // which reads noticeably thinner than the rest of the set.
      if (resolved.stroke !== undefined && resolved['stroke-width'] === undefined) {
        resolved['stroke-width'] = STROKE_WIDTH
      }

      const parts = Object.entries(resolved).map(
        ([k, v]) => `${k}="${escapeAttr(v)}"`,
      )
      return `<${tag}${parts.length ? ' ' + parts.join(' ') : ''}/>`
    })
    .join('')
}

/**
 * Build and register the collections. Safe to call more than once — Iconify
 * simply overwrites the previous registration.
 */
export function registerHugeIcons(names: string[] = lucideIconNames()): void {
  const icons: Record<string, { body: string }> = {}

  for (const name of names) {
    const data = lucideIconData(name) as HugeIconNode[] | undefined
    if (!data) continue
    icons[name] = { body: hugeIconToIconifyBody(data) }
  }

  const collection = {
    width: VIEWBOX,
    height: VIEWBOX,
    icons,
  }

  // Serve the legacy `i-lucide-*` names, and expose the same glyphs under an
  // explicit `hugeicons` prefix for any new code that prefers it.
  addCollection({ prefix: 'lucide', ...collection })
  addCollection({ prefix: 'hugeicons', ...collection })
}
