/**
 * Hairline Lowering — preset definitions and shared types.
 *
 * All values are 0–100% (no clinical cm figures were given, matching the
 * existing slider range in ProcedureSidebar).
 *
 * Region ids (from anatomy/hairlineRegions.ts):
 *   hairline-central          — mid-forehead advancement
 *   hairline-temporal-right   — right temporal corner fill
 *   hairline-temporal-left    — left temporal corner fill
 *
 * Clinical reference:
 *   Central addresses a uniformly high forehead.
 *   Temporal fills a receded corner / M-shaped recession — the more
 *   common standalone complaint. Presets reflect both patterns.
 */

export interface HairlineParams {
  'hairline-central': number
  'hairline-temporal-right': number
  'hairline-temporal-left': number
}

export const NEUTRAL_HAIRLINE_PARAMS: HairlineParams = {
  'hairline-central': 0,
  'hairline-temporal-right': 0,
  'hairline-temporal-left': 0,
}

export interface HairlinePreset {
  id: string
  label: string
  description: string
  params: HairlineParams
  isBuiltIn: true
}

export interface CustomHairlinePreset {
  id: string
  label: string
  description: string
  params: HairlineParams
  isBuiltIn: false
}

export type AnyHairlinePreset = HairlinePreset | CustomHairlinePreset

export const HAIRLINE_PRESETS: HairlinePreset[] = [
  {
    id: 'central-subtle',
    label: 'Central Subtle',
    description:
      'Light central advancement — takes the edge off a high forehead without an obvious change.',
    isBuiltIn: true,
    params: { 'hairline-central': 25, 'hairline-temporal-right': 0, 'hairline-temporal-left': 0 },
  },
  {
    id: 'central-moderate',
    label: 'Central Moderate',
    description:
      'Standard central lowering for a noticeably high forehead. The most common isolated central result.',
    isBuiltIn: true,
    params: { 'hairline-central': 55, 'hairline-temporal-right': 0, 'hairline-temporal-left': 0 },
  },
  {
    id: 'central-full',
    label: 'Central Full',
    description:
      'Significant central advancement — appropriate for a very high forehead with strong patient preference for change.',
    isBuiltIn: true,
    params: { 'hairline-central': 80, 'hairline-temporal-right': 0, 'hairline-temporal-left': 0 },
  },
  {
    id: 'temporal-bilateral',
    label: 'Temporal Fill',
    description:
      'Fills both temporal corners without touching the central line — targets an M-shaped recession.',
    isBuiltIn: true,
    params: { 'hairline-central': 0, 'hairline-temporal-right': 55, 'hairline-temporal-left': 55 },
  },
  {
    id: 'temporal-subtle',
    label: 'Temporal Subtle',
    description: 'Light bilateral temporal fill for minimal M-shape correction.',
    isBuiltIn: true,
    params: { 'hairline-central': 0, 'hairline-temporal-right': 30, 'hairline-temporal-left': 30 },
  },
  {
    id: 'temporal-full',
    label: 'Temporal Full',
    description:
      'Strong bilateral temporal fill — for pronounced M-shaped recession or wide temples.',
    isBuiltIn: true,
    params: { 'hairline-central': 0, 'hairline-temporal-right': 80, 'hairline-temporal-left': 80 },
  },
  {
    id: 'balanced',
    label: 'Balanced Lowering',
    description:
      'Moderate central advancement combined with bilateral temporal fill — addresses a high forehead and recession simultaneously.',
    isBuiltIn: true,
    params: { 'hairline-central': 50, 'hairline-temporal-right': 45, 'hairline-temporal-left': 45 },
  },
  {
    id: 'full-frame',
    label: 'Full Frame',
    description:
      'Maximal advancement across all zones — creates the most significant forehead reduction. Best for high forehead + widened temples together.',
    isBuiltIn: true,
    params: { 'hairline-central': 80, 'hairline-temporal-right': 75, 'hairline-temporal-left': 75 },
  },
  {
    id: 'temporal-right-only',
    label: 'Right Temple Only',
    description:
      'Isolates the right temporal corner — illustrates unilateral correction for asymmetric recession.',
    isBuiltIn: true,
    params: { 'hairline-central': 0, 'hairline-temporal-right': 60, 'hairline-temporal-left': 0 },
  },
  {
    id: 'temporal-left-only',
    label: 'Left Temple Only',
    description:
      'Isolates the left temporal corner — mirror of Right Temple Only.',
    isBuiltIn: true,
    params: { 'hairline-central': 0, 'hairline-temporal-right': 0, 'hairline-temporal-left': 60 },
  },
]

// ─── Custom preset persistence ───────────────────────────────────────────────

const STORAGE_KEY = 'facify:hairline-presets:v1'

export function loadCustomHairlinePresets(): CustomHairlinePreset[] {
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
        typeof item.params['hairline-central'] === 'number',
    ) as CustomHairlinePreset[]
  } catch {
    return []
  }
}

export function saveCustomHairlinePresets(presets: CustomHairlinePreset[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(presets))
  } catch {
    /* quota exceeded etc. */
  }
}
