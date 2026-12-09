# Facify Labs

A real-time facial deformation system that uses a single anatomical deformation model to drive both a 3D face and a live camera feed simultaneously.

Two modes:

- **Live AR** — applies aesthetic procedures to your live camera feed in real time. No scan required.
- **3D Playground** — scan your face once (front, left, right) to build a 3D model, then run measurements and simulate procedures on it at your own pace.

> **Not a medical tool.** Procedure simulations are visual previews only. Where no clinical reference exists, controls use a 0–100% scale rather than fabricated units, and the UI says so explicitly. Do not use this to make medical decisions.

---

## Procedures

All five procedures are available in both Live AR and 3D Playground and share identical controls between them.

### Buccal Fat Removal

Volume-based controls calibrated against real pad anatomy (`src/anatomy/buccalFatData.ts`):

- Full pad ≈ 9.3 cc per side; typical surgical removal 2.6–4.5 cc
- Hard cap at 50% of the pad per side (the "50% rule"), enforced across both region sliders combined
- Two regions per side: **Main Body** and **Buccal Extension** (posterior)
- **Area** slider controls the deformation radius within a verified safe range (clear of cheekbone, nose, jawline)

**Presets** (10 built-in + save your own):

Each built-in preset carries its own recommended intensity — selecting a preset automatically snaps the intensity slider to that value so the result always looks natural on screen. Stronger presets use a lower intensity to compensate for their higher cc values; the user can still drag the slider freely after selecting.

| Preset | Default Intensity | Character |
|---|---|---|
| Feather Touch | 50% | Barely-there softening |
| Natural Slim | 48% | Light bilateral reduction |
| Classic Reduction | 42% | Standard consultation starting point |
| Sculpted Cheeks | 38% | Main body emphasis, visible midface definition |
| Contoured | 40% | Even front-to-back hollow |
| High-Cheekbone Look | 32% | Heavier main body, accentuates zygomatic arch |
| Full Reduction | 25% | Strongest preset — upper bound for exploring the effect |
| Anterior Focus | 38% | Nasolabial fullness only, posterior unchanged |
| Posterior Focus | 42% | Lateral width reduction, central midface unchanged |
| Asymmetric Correction | 40% | Demonstrates per-side balancing |

**Fine-tune controls:**
- **Pocket Height** — shifts the removal zone up toward the cheekbone or down toward the jaw
- **Lateral Spread** — widens the pocket outward or tightens it toward the nasolabial fold
- **Depth Bias** — blends the deformation direction toward the skin surface or deeper inward

---

### Lip Augmentation

Morph-parameter based, with seven independent sliders all operating in canonical space:

| Parameter | Range | Effect |
|---|---|---|
| Lip Size | −1 → +1 | Overall forward volume |
| Lip Height | −1 → +1 | Upper lip border vertical position |
| Thickness | −1 → +1 | Inner lip edge fullness |
| Mouth Size | −1 → +1 | Corner horizontal span |
| Smile | 0 → 1 | Corner lift |
| Lip Shape | −1 → +1 | Cupid's bow curvature (sin² bell curve) |
| Definition | 0 → 1 | Vermilion forward push |

**Presets** (10 built-in + save your own):
Natural Enhancement, Soft Volume, Cupid's Bow, Plush Lips, Classic Filler, Full Volume, Wide Smile, Defined Contour, Balanced Proportion, Glam.

**Intensity** slider scales all preset parameters linearly from 0–100%, so a preset can be dialled down without touching individual params.

---

### Dimpleplasty

Position-first: the surgeon marks a spot on the cheek, not a fixed landmark.

- Defaults to the **Khoo Boo-Chai point** (intersection of a vertical line from the outer eye corner and a horizontal from the mouth corner) — the standard clinical starting reference
- Click anywhere on the cheek in 3D Playground to reposition; in Live AR the point is face-anchored to the nearest landmark so it follows head movement
- In Live AR, depth scales with detected smile intensity — real dimples only show when the buccinator contracts

**Presets** (10 built-in + save your own):
Natural Dimples, Classic Bilateral, Single Left, Single Right, Deep Dimples, Subtle Smile Dimples, High-Cheek, Low-Cheek, Soft Asymmetrical, Defined Glam.

**Per-side controls:** enabled toggle, Size, Depth, Position X, Position Y, Darkness  
**Global controls:** Shape (round / oval / soft), Definition, Intensity, Symmetry lock, Smile Responsiveness

---

### Endoscopic Brow Lift

Two zones per side — **Lateral** (outer third, addresses brow/lid hooding, the most common complaint) and **Medial** (inner third, softens glabellar tension). No clinical mm figures available; controls are 0–100%.

Lateral and Medial arcs are concatenated into one continuous path per side with per-point magnitude interpolation, so the lift reads as a single ridge rather than two separate bumps.

**Presets** (10 built-in + save your own):

Each built-in preset carries its own recommended intensity — selecting a preset automatically snaps the intensity slider to that value. Heavier presets use a lower intensity so the result always looks natural; the user can still drag the slider freely after selecting.

| Preset | Default Intensity | Character |
|---|---|---|
| Subtle Refresh | 80% | Light bilateral opener |
| Lateral Open | 70% | Outer-third hooding only |
| Classic Lift | 65% | Standard endoscopic result |
| Glabellar Soften | 65% | Medial-dominant, reduces "elevens" |
| Arch Definition | 60% | Clean natural curve |
| Full Bilateral | 55% | Uniform elevation |
| Youthful Arc | 55% | High lateral sweep |
| Right-Side Correction | 65% | Asymmetry demonstration |
| Left-Side Correction | 65% | Mirror of above |
| Maximal Lift | 40% | Near-ceiling for significant ptosis |

**Fine-tune controls:**
- **Peak Offset X** — shifts the lift zone laterally along the brow
- **Peak Offset Y** — raises or lowers the starting point of the lift
- **Forward Tilt** — adjusts the Z component of the lift direction (rolls brow outward vs lifts vertically)

---

### Hairline Lowering

MediaPipe has no hair/scalp geometry, so this advances the visible forehead-skin boundary as a proxy for the surgical effect. Three regions: **Central Advancement** (high forehead) and **Temporal Point** per side (M-shaped recession — the more common standalone complaint).

**Presets** (10 built-in + save your own):

| Preset | Character |
|---|---|
| Central Subtle / Moderate / Full | Central-only, three intensities |
| Temporal Subtle / Fill / Full | Bilateral temporal-only, three intensities |
| Balanced Lowering | Central + bilateral temporal combined |
| Full Frame | Maximum across all zones |
| Right / Left Temple Only | Unilateral correction |

**Fine-tune controls:**
- **Advancement Strength** (0.2×–2.0×) — scales how far the skin boundary advances without touching the region sliders
- **Temporal Spread** (0.5×–1.5×) — widens the temporal fill radius independently of the central band
- **Advancement Angle** — steepens the downward direction (+) or flattens it to a more horizontal advance (−)

---

## Analysis (3D Playground only)

Ten measurements computed directly from scanned landmarks. No metric camera calibration is performed, so values without a real formula source are shown as ratios or relative numbers — never fabricated millimetres.

| Measurement | Method |
|---|---|
| Facial Thirds | Hairline-to-brow / brow-to-nose-base / nose-base-to-chin ratios |
| Five-Eye Ratio | Face width expressed in eye-width units |
| Facial Depth | Nose tip projection relative to face plane |
| Contour Line | Side-profile curvature |
| Side Face Angle | Forehead-to-chin lateral angle |
| Lifting Angle | Jaw-to-ear vector angle |
| Nasal Tip Projection | Tip distance from alar base |
| E-Line | Lip position relative to Ricketts E-line |
| Lip-Chin Ratio | Lower-lip to chin height proportion |
| Lip Ratio | Upper-to-lower lip height ratio |

---

## Getting started

Requires Node.js and a webcam.

```bash
npm install
npm run dev
```

Open the printed local URL and allow camera access.

```bash
npm run build     # type-check (tsc -b) then production build
npm run preview   # serve the production build
npm run lint      # oxlint
```

MediaPipe's WASM runtime and face-landmarker model are fetched from a CDN on first load — an internet connection is required at startup.

---

## Tech stack

| | |
|---|---|
| Build | Vite 8, TypeScript 6 |
| UI | React 19, Tailwind CSS v4 |
| 3D | Three.js 0.186, `@react-three/fiber`, `@react-three/drei` |
| Tracking | MediaPipe FaceLandmarker (`@mediapipe/tasks-vision`) — 468-point face mesh |
| Lint | oxlint |

---

## How it works

### Tracking

`src/tracking/useFaceLandmarker.ts` runs MediaPipe on every animation frame and exposes the latest 468 landmarks through a ref, so the tracking loop never triggers a React re-render.

### Deformation model

Every procedure is described as a list of *deformation zones* (`getDeformationZones` in `src/simulation/deformFace.ts`): anchor points, a magnitude, a radius, a direction, and an optional shadow strength. That single description feeds both renderers identically, so a slider means the same thing in both modes:

- **3D Playground** displaces mesh vertices on the CPU (`src/deformation/radialField.ts`)
- **Live AR** evaluates the same math per pixel in a fragment shader (`src/livear/warpShader.ts`), solving a backward-mapped warp by fixed-point iteration

### Preset system

Each procedure (except Dimpleplasty, which uses the existing `DimpleConfiguration` type) has three layers:

1. **Presets file** (`*Presets.ts`) — typed parameter struct, neutral defaults, 10 built-in presets, and localStorage persistence for custom saves
2. **Hook** (`use*Presets.ts`) — manages active preset, intensity scaling (linear lerp from neutral → preset params), manual override detection, and CRUD for custom presets
3. **`useProcedureControls`** — `select*Preset` functions that sync the hook state *and* the underlying deformation state (`extractedCc` / `liftPercent`) together, with the per-side clinical caps enforced

Manual slider moves automatically clear the active preset, mirroring how the lip augmentation panel works.

### Live AR specifics

- **Scale invariance** — radius and magnitude scale with the live interocular distance each frame, so effects stay proportional as you lean toward or away from the camera
- **Smoothing** — landmarks pass through a One Euro Filter (`oneEuroFilter.ts`): heavy smoothing when still, light when moving, balancing jitter against lag
- **Face-anchored points** — clicked dimple positions attach to the nearest landmark plus a scale-normalised offset, so they follow head movement (`faceAnchoredPoint.ts`)
- **Smile detection** — mouth width relative to a rolling neutral baseline drives dimple depth in real time (`smileTracker.ts`)
- **Shadow shading** — recessing procedures (dimple, buccal fat) get a per-pixel darkening scaled by live depth to read as a hollow rather than a flat pucker
- **Robust hairline anchors** — derived from glabella and the outer eye corner scaled by interocular distance, rather than read from landmarks at the top edge of MediaPipe's tracked region (the first to be cropped or occluded by hair)

---

## Project layout

```
src/
  anatomy/        Landmark groups, region definitions, clinical reference data
                  buccalFatData.ts — pad volume constants (9.3 cc avg, 50% rule)
                  browRegions.ts   — lateral/medial brow paths
                  hairlineRegions.ts — central + temporal anchor derivation
                  regions.ts       — buccal fat regions + KBC point
  analysis/       Ten measurements and the analysis rail UI
  camera/         Camera access hook
  deformation/    Radial falloff math (CPU path)
  lipaugmentation/
    lipPresets.ts           — 10 built-in lip presets + types
    useLipAugmentation.ts   — preset hook with intensity scaling
    lipMorphToDeform.ts     — morph params → deformation zones
    LipAugmentationPanel.tsx
  livear/         Live AR: shader warp, smoothing, smile tracker, viewport mapping
  math/           Vectors, head pose, canonical (pose-corrected) space
  model/          3D face model construction
  render/         3D viewer, camera rig, measurement overlays
  scan/           Guided front/left/right scan flow
  simulation/
    deformFace.ts              — zone builder + vertex deformer (single source of truth)
    useProcedureControls.ts    — all procedure state, preset wiring, fine-tune params
    ProcedureSidebar.tsx       — sidebar UI for all five procedures
    procedures.ts              — procedure registry
    buccalFatPresets.ts        — 10 built-in buccal presets + persistence
    useBuccalFatPresets.ts
    browLiftPresets.ts         — 10 built-in brow lift presets + persistence
    useBrowLiftPresets.ts
    hairlinePresets.ts         — 10 built-in hairline presets + persistence
    useHairlinePresets.ts
    dimplePresets.ts           — 10 built-in dimple presets + configuration types
    dimplePresetsStore.ts      — dimple custom preset localStorage
    dimpleCustomization.ts     — dimple customization hook
    DimpleSidebar.tsx
    SimulationViewer.tsx
  tracking/       MediaPipe FaceLandmarker hook
  types/          Shared TypeScript types (Vec3, FaceModel, …)
```

---

## Known limitations

- Tuned constants (radii, magnitudes, shadow strength, smoothing parameters) are reasoned starting points refined from real-camera feedback, not lab-measured optima.
- Pixel-warp reshaping distorts high-frequency texture such as eyebrow hair and cannot reproduce true 3D tissue motion. Lip Augmentation can move the vermilion border but cannot roll it outward the way a real bullhorn lift everts the lip.
- MediaPipe tracking quality degrades under poor lighting, extreme head poses, and partial occlusion (hair, hands, glasses).
- Preset volumes (buccal fat cc values) and lift percentages are visual starting points — not surgical dosing recommendations.
