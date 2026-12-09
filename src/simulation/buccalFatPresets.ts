/**
 * Buccal Fat Removal — preset definitions and shared types.
 *
 * Each preset describes the cc extracted per region (by region-id key) and
 * an overall intensity multiplier, so the sidebar can apply it like a
 * "starting point" that the surgeon then fine-tunes per side.
 *
 * Region ids (from anatomy/regions.ts):
 *   buccal-main-right   / buccal-main-left
 *   buccal-extension-right / buccal-extension-left
 *
 * Volume ranges are intentionally conservative — the mesh deformation is
 * quite sensitive to cc values, so even 0.5–1.0 cc reads clearly on screen.
 * Full pad ≈ 9.3 cc, typical surgical removal 2.6–4.5 cc, hard cap ≈ 4.6 cc.
 * Presets stay well under the clinical ceiling so the default appearance
 * is a believable subtle change, not an overcorrected hollow.
 */

export interface BuccalFatParams {
  /** cc extracted from the main body of the buccal fat pad — right side */
  'buccal-main-right': number
  /** cc extracted from the buccal extension (posterior) — right side */
  'buccal-extension-right': number
  /** cc extracted from the main body — left side */
  'buccal-main-left': number
  /** cc extracted from the buccal extension — left side */
  'buccal-extension-left': number
}

export const NEUTRAL_BUCCAL_PARAMS: BuccalFatParams = {
  'buccal-main-right': 0,
  'buccal-extension-right': 0,
  'buccal-main-left': 0,
  'buccal-extension-left': 0,
}

export interface BuccalFatPreset {
  id: string
  label: string
  description: string
  params: BuccalFatParams
  /** Intensity (0–100) the slider should snap to when this preset is selected.
   *  Stronger presets use a lower value so the on-screen result stays natural. */
  defaultIntensity: number
  isBuiltIn: true
}

export interface CustomBuccalFatPreset {
  id: string
  label: string
  description: string
  params: BuccalFatParams
  isBuiltIn: false
}

export type AnyBuccalFatPreset = BuccalFatPreset | CustomBuccalFatPreset

/** Helper to build a symmetric (left = right) preset entry. */
function sym(
  id: string,
  label: string,
  description: string,
  mainCc: number,
  extCc: number,
  defaultIntensity: number,
): BuccalFatPreset {
  return {
    id,
    label,
    description,
    defaultIntensity,
    isBuiltIn: true,
    params: {
      'buccal-main-right': mainCc,
      'buccal-extension-right': extCc,
      'buccal-main-left': mainCc,
      'buccal-extension-left': extCc,
    },
  }
}

export const BUCCAL_FAT_PRESETS: BuccalFatPreset[] = [
  sym(
    'feather',
    'Feather Touch',
    'Barely-there softening — takes the edge off fullness without any visible contouring.',
    0.3, 0.1, 50,
  ),
  sym(
    'natural-slim',
    'Natural Slim',
    'Very light bilateral reduction — a naturally slimmer midface that reads as "just your face" rather than a procedure.',
    0.5, 0.2, 48,
  ),
  sym(
    'classic',
    'Classic Reduction',
    'Moderate bilateral removal, the most common consultation starting point. Visible definition without hollowing.',
    0.8, 0.3, 42,
  ),
  sym(
    'sculpted',
    'Sculpted Cheeks',
    'Main-body emphasis for visible midface definition while keeping the extension largely intact.',
    1.0, 0.2, 38,
  ),
  sym(
    'contoured',
    'Contoured',
    'Even extraction across main body and extension for a smooth, uniform softening without a sharp pocket boundary.',
    0.8, 0.5, 40,
  ),
  sym(
    'high-cheekbone',
    'High-Cheekbone Look',
    'Heavier main body removal to accentuate the zygomatic arch. Still conservative — avoids the gaunt look.',
    1.2, 0.2, 32,
  ),
  sym(
    'full-reduction',
    'Full Reduction',
    'The strongest preset — clearly visible contouring. Use as the upper bound when exploring the effect.',
    1.5, 0.3, 25,
  ),
  {
    id: 'anterior-focus',
    label: 'Anterior Focus',
    description:
      'Removes mainly from the front (main body) — targets nasolabial fullness without widening the posterior cheek.',
    defaultIntensity: 38,
    isBuiltIn: true,
    params: {
      'buccal-main-right': 1.0,
      'buccal-extension-right': 0.1,
      'buccal-main-left': 1.0,
      'buccal-extension-left': 0.1,
    },
  },
  {
    id: 'posterior-focus',
    label: 'Posterior Focus',
    description:
      'Targets the buccal extension — narrows lateral face width without affecting the central midface.',
    defaultIntensity: 42,
    isBuiltIn: true,
    params: {
      'buccal-main-right': 0.3,
      'buccal-extension-right': 0.8,
      'buccal-main-left': 0.3,
      'buccal-extension-left': 0.8,
    },
  },
  {
    id: 'asymmetric-correction',
    label: 'Asymmetric Correction',
    description:
      'Slightly more removal on the right — demonstrates how surgeons balance contour asymmetry. Adjust per individual anatomy.',
    defaultIntensity: 40,
    isBuiltIn: true,
    params: {
      'buccal-main-right': 0.9,
      'buccal-extension-right': 0.3,
      'buccal-main-left': 0.6,
      'buccal-extension-left': 0.2,
    },
  },
]

// ─── Custom preset persistence ───────────────────────────────────────────────

const STORAGE_KEY = 'facify:buccal-fat-presets:v1'

export function loadCustomBuccalPresets(): CustomBuccalFatPreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.label === 'string' &&
        item.params &&
        typeof item.params['buccal-main-right'] === 'number',
    ) as CustomBuccalFatPreset[]
  } catch {
    return []
  }
}

export function saveCustomBuccalPresets(presets: CustomBuccalFatPreset[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(presets))
  } catch {
    /* quota exceeded etc. */
  }
}
