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
 * Volume ranges are grounded in the buccalFatData constants:
 *   Full pad ≈ 9.3 cc, typical removal 2.6–4.5 cc, hard cap ≈ 4.6 cc per side.
 *   Conservative presets stay at 2–3 cc; moderate 3–4 cc; aggressive 4–4.5 cc.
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
): BuccalFatPreset {
  return {
    id,
    label,
    description,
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
    'Minimal extraction — softens fullness without visible contouring. Good for patients who want a subtle refresh.',
    1.2,
    0.6,
  ),
  sym(
    'natural-slim',
    'Natural Slim',
    'Light bilateral reduction giving a naturally slimmer midface with no hollowing at rest.',
    1.8,
    0.8,
  ),
  sym(
    'classic',
    'Classic Reduction',
    'Standard bilateral removal in the typical surgical range (2.6–4.5 cc). The most common outcome reference.',
    2.4,
    1.0,
  ),
  sym(
    'sculpted',
    'Sculpted Cheeks',
    'Moderate extraction emphasising the main body — creates visible midface definition while preserving extension fullness.',
    3.0,
    0.8,
  ),
  sym(
    'contoured',
    'Contoured',
    'Even extraction across main body and extension for a smooth, uniform hollowing without a sharp boundary.',
    2.5,
    1.5,
  ),
  sym(
    'high-cheekbone',
    'High-Cheekbone Look',
    'Heavier main body removal to accentuate the zygomatic arch and push visual weight upward.',
    3.5,
    0.6,
  ),
  sym(
    'full-reduction',
    'Full Reduction',
    'Near-ceiling bilateral removal — maximum safe contouring within the 50% rule. Visible hollowing at rest.',
    3.8,
    0.7,
  ),
  {
    id: 'anterior-focus',
    label: 'Anterior Focus',
    description:
      'Removes mainly from the front (main body) with minimal posterior touch — targets nasolabial fullness without altering posterior cheek width.',
    isBuiltIn: true,
    params: {
      'buccal-main-right': 3.2,
      'buccal-extension-right': 0.3,
      'buccal-main-left': 3.2,
      'buccal-extension-left': 0.3,
    },
  },
  {
    id: 'posterior-focus',
    label: 'Posterior Focus',
    description:
      'Targets the buccal extension more than the main body — narrows the lateral cheek and reduces face width without affecting the central midface.',
    isBuiltIn: true,
    params: {
      'buccal-main-right': 1.0,
      'buccal-extension-right': 2.4,
      'buccal-main-left': 1.0,
      'buccal-extension-left': 2.4,
    },
  },
  {
    id: 'asymmetric-correction',
    label: 'Asymmetric Correction',
    description:
      'Slightly more removal on the right to demonstrate how surgeons balance contour asymmetry. Adjust per individual anatomy.',
    isBuiltIn: true,
    params: {
      'buccal-main-right': 2.8,
      'buccal-extension-right': 1.2,
      'buccal-main-left': 2.2,
      'buccal-extension-left': 0.8,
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
