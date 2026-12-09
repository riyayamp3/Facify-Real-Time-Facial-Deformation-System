/**
 * Endoscopic Brow Lift — preset definitions and shared types.
 *
 * All values are 0–100% (no clinical mm figures were given for this
 * procedure, matching the existing slider range in ProcedureSidebar).
 *
 * Region ids (from anatomy/browRegions.ts):
 *   brow-lateral-right  brow-medial-right
 *   brow-lateral-left   brow-medial-left
 *
 * Clinical reference:
 *   Lateral lift addresses brow/lid hooding — the far more common
 *   complaint. Medial lift softens glabellar tension and raises the
 *   inner brow arch. Most presets therefore weight lateral higher.
 */

export interface BrowLiftParams {
  'brow-lateral-right': number
  'brow-medial-right': number
  'brow-lateral-left': number
  'brow-medial-left': number
}

export const NEUTRAL_BROW_PARAMS: BrowLiftParams = {
  'brow-lateral-right': 0,
  'brow-medial-right': 0,
  'brow-lateral-left': 0,
  'brow-medial-left': 0,
}

export interface BrowLiftPreset {
  id: string
  label: string
  description: string
  params: BrowLiftParams
  /** Intensity (0–100) the slider snaps to when this preset is selected.
   *  Heavier presets use a lower value so the on-screen result stays natural. */
  defaultIntensity: number
  isBuiltIn: true
}

export interface CustomBrowLiftPreset {
  id: string
  label: string
  description: string
  params: BrowLiftParams
  isBuiltIn: false
}

export type AnyBrowLiftPreset = BrowLiftPreset | CustomBrowLiftPreset

/** Build a symmetric (left = right) preset. */
function sym(
  id: string,
  label: string,
  description: string,
  lateral: number,
  medial: number,
  defaultIntensity: number,
): BrowLiftPreset {
  return {
    id,
    label,
    description,
    defaultIntensity,
    isBuiltIn: true,
    params: {
      'brow-lateral-right': lateral,
      'brow-medial-right': medial,
      'brow-lateral-left': lateral,
      'brow-medial-left': medial,
    },
  }
}

export const BROW_LIFT_PRESETS: BrowLiftPreset[] = [
  sym(
    'subtle-refresh',
    'Subtle Refresh',
    'Light bilateral lift — opens the eye area without an obvious "done" appearance. Good first consultation starting point.',
    25, 10, 80,
  ),
  sym(
    'lateral-open',
    'Lateral Open',
    'Targets lateral hooding only. Lifts the outer third of the brow to reduce lid heaviness, leaving the inner arch unchanged.',
    50, 0, 70,
  ),
  sym(
    'classic-lift',
    'Classic Lift',
    'Standard endoscopic result — moderate lateral elevation with light medial support. The most common aesthetic outcome.',
    55, 25, 65,
  ),
  sym(
    'arch-definition',
    'Arch Definition',
    'Emphasises the natural arch by lifting lateral more than medial, creating a clean curve without over-raising the inner brow.',
    65, 20, 60,
  ),
  sym(
    'full-bilateral',
    'Full Bilateral',
    'Even elevation across the full brow — appropriate for significant ptosis or a uniformly flat brow profile.',
    70, 65, 55,
  ),
  sym(
    'glabellar-soften',
    'Glabellar Soften',
    'Medial-dominant lift to reduce furrowing and "elevens" between the brows while keeping the outer arch natural.',
    20, 60, 65,
  ),
  sym(
    'youthful-arc',
    'Youthful Arc',
    'High lateral, low medial — recreates the gently upswept brow shape associated with a younger appearance.',
    75, 15, 55,
  ),
  sym(
    'maximal-lift',
    'Maximal Lift',
    'Near-ceiling bilateral elevation. For significant hooding or brow ptosis; discuss realistic expectations carefully.',
    85, 75, 40,
  ),
  {
    id: 'right-correction',
    label: 'Right-Side Correction',
    description:
      'More lift on the right to illustrate asymmetry correction. Adjust per individual anatomy — surgeons match the dominant side.',
    defaultIntensity: 65,
    isBuiltIn: true,
    params: {
      'brow-lateral-right': 65,
      'brow-medial-right': 30,
      'brow-lateral-left': 40,
      'brow-medial-left': 15,
    },
  },
  {
    id: 'left-correction',
    label: 'Left-Side Correction',
    description:
      'More lift on the left to illustrate asymmetry correction. Mirror of Right-Side Correction.',
    defaultIntensity: 65,
    isBuiltIn: true,
    params: {
      'brow-lateral-right': 40,
      'brow-medial-right': 15,
      'brow-lateral-left': 65,
      'brow-medial-left': 30,
    },
  },
]

// ─── Custom preset persistence ───────────────────────────────────────────────

const STORAGE_KEY = 'facify:brow-lift-presets:v1'

export function loadCustomBrowPresets(): CustomBrowLiftPreset[] {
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
        typeof item.params['brow-lateral-right'] === 'number',
    ) as CustomBrowLiftPreset[]
  } catch {
    return []
  }
}

export function saveCustomBrowPresets(presets: CustomBrowLiftPreset[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(presets))
  } catch {
    /* quota exceeded etc. */
  }
}
