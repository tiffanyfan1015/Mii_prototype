# Mii-like 3D Avatar Builder Prototype Plan

## 1. Project Goal

Build a lightweight browser-based 3D avatar editor inspired by Mii-style character creation.

The prototype should run entirely in the browser and should not require Blender, GLB assets, a database, or an external 3D authoring pipeline.

Users should be able to create a stylized avatar with both a head and full body, customize facial proportions and appearance, switch basic visual parts, trigger simple animations such as waving and talking, and save/load the avatar configuration locally.

The main purpose of this prototype is to validate:

1. Whether a procedural Three.js avatar can achieve an acceptable Mii-like look.
2. Whether the avatar customization UX feels good.
3. Whether a pure web-based approach is sufficient before introducing external 3D assets.

---

## 2. MVP Scope

The first prototype should support:

- Full-body avatar
- Head and face customization
- 3 hairstyle presets
- 3 eye presets
- 3 nose presets
- 3 mouth presets
- 3 top/clothing presets
- Skin color selection
- Hair color selection
- Eye color selection
- Top color selection
- Bottom color selection for a fixed pants style
- Face width slider
- Face height slider
- Eye size slider
- Eye spacing slider
- Eye vertical position slider
- Eye rotation slider
- Nose size slider
- Nose vertical position slider
- Mouth width slider
- Mouth vertical position slider
- Body scale slider
- Idle pose
- Wave animation
- Talking animation
- Local save/load using localStorage
- Reset to default avatar
- Desktop-first responsive layout
- Keyboard-accessible labeled controls
- Reduced-motion support
- Basic loading and WebGL error fallback

The avatar should remain intentionally stylized and simple.

---

## 3. Non-Goals

Do not implement these in the first prototype:

- Blender workflow
- GLB / glTF assets
- Maya / Unity / Unreal integration
- Database
- Authentication
- User accounts
- Multiplayer
- AI generation
- Real phoneme-accurate lip sync
- Voice recognition
- Cloth simulation
- Hair physics
- Realistic skin
- Realistic human anatomy
- Complex IK
- Marketplace
- User-uploaded clothing
- Mobile app
- Backend API unless absolutely necessary

The prototype should remain fully client-side unless Next.js requires minimal server scaffolding.

---

## 4. Recommended Tech Stack

### Frontend

- Next.js
- TypeScript
- React
- React Three Fiber
- Three.js
- @react-three/drei
- Zustand
- Tailwind CSS
- Zod

### Persistence

- Browser localStorage

### Optional utility libraries

- GSAP only if animation code becomes difficult to maintain

Prefer native Three.js / React Three Fiber animation loops before adding GSAP.

---

## 5. Architecture Overview

```text
Next.js App
│
├── Avatar Editor UI
│   ├── Face controls
│   ├── Hair controls
│   ├── Eye controls
│   ├── Nose controls
│   ├── Mouth controls
│   ├── Clothing controls
│   └── Animation controls
│
├── Zustand Avatar Store
│   └── AvatarConfig
│
├── AvatarCanvas
│   └── React Three Fiber
│       └── Avatar
│           ├── Head
│           ├── Hair
│           ├── Eyes
│           ├── Eyebrows
│           ├── Nose
│           ├── Mouth
│           ├── Torso
│           ├── Arms
│           ├── Hands
│           ├── Legs
│           └── Clothing
│
└── localStorage
```

The AvatarConfig object must be the source of truth.

The renderer should be considered a pure visual interpretation of AvatarConfig.

---

## 6. Core Data Model

Create a serializable `AvatarConfig` type.

Suggested starting schema:

```ts
export type AvatarConfig = {
  version: 1

  skinColor: string

  body: {
    scale: number
  }

  face: {
    width: number
    height: number
  }

  hair: {
    style: 'hair_01' | 'hair_02' | 'hair_03'
    color: string
  }

  eyes: {
    style: 'eye_01' | 'eye_02' | 'eye_03'
    color: string
    size: number
    spacing: number
    height: number
    rotation: number
  }

  nose: {
    style: 'nose_01' | 'nose_02' | 'nose_03'
    size: number
    height: number
  }

  mouth: {
    style: 'mouth_01' | 'mouth_02' | 'mouth_03'
    width: number
    height: number
  }

  clothes: {
    top: 'top_01' | 'top_02' | 'top_03'
    topColor: string
    bottomColor: string
  }
}
```

Keep all values serializable.

Do not store Three.js objects, Vector3 instances, meshes, materials, refs, or animation state inside AvatarConfig.

---

## 7. Suggested Default Config

```ts
export const defaultAvatarConfig: AvatarConfig = {
  version: 1,
  skinColor: '#d8a17c',

  body: {
    scale: 1,
  },

  face: {
    width: 1,
    height: 1,
  },

  hair: {
    style: 'hair_01',
    color: '#33251f',
  },

  eyes: {
    style: 'eye_01',
    color: '#2f241f',
    size: 1,
    spacing: 1,
    height: 0,
    rotation: 0,
  },

  nose: {
    style: 'nose_01',
    size: 1,
    height: 0,
  },

  mouth: {
    style: 'mouth_01',
    width: 1,
    height: 0,
  },

  clothes: {
    top: 'top_01',
    topColor: '#4f7cff',
    bottomColor: '#444444',
  },
}
```

---

## 8. State Management

Use Zustand.

Suggested store responsibilities:

```ts
type AvatarStore = {
  config: AvatarConfig
  isTalking: boolean
  waveTrigger: number

  updateFace: (patch: Partial<AvatarConfig['face']>) => void
  updateEyes: (patch: Partial<AvatarConfig['eyes']>) => void
  updateNose: (patch: Partial<AvatarConfig['nose']>) => void
  updateMouth: (patch: Partial<AvatarConfig['mouth']>) => void
  updateHair: (patch: Partial<AvatarConfig['hair']>) => void
  updateBody: (patch: Partial<AvatarConfig['body']>) => void
  updateClothes: (patch: Partial<AvatarConfig['clothes']>) => void

  setSkinColor: (color: string) => void
  setTalking: (isTalking: boolean) => void
  triggerWave: () => void

  save: () => void
  reset: () => void
}
```

`isTalking` is runtime-only state and must not be included in AvatarConfig or localStorage.

Incrementing `waveTrigger` starts a one-shot wave. While a wave is already playing, additional triggers should be ignored.

Idle and blink are always-active base animations rather than exclusive store states. Talking may continue during a wave.

Changing presets, resetting, stopping Talk, or finishing Wave must not leave stale mesh scale or rotation values behind.

Do not tightly couple UI components to Three.js refs.

UI updates the store.

The avatar renderer subscribes to the store.

### Control metadata

Define slider constraints in one shared, typed metadata object. The editor UI and runtime validation must use the same `min`, `max`, `step`, and default values.

| Setting | Min | Max | Step |
| --- | ---: | ---: | ---: |
| Body scale | 0.8 | 1.2 | 0.01 |
| Face width | 0.75 | 1.25 | 0.01 |
| Face height | 0.75 | 1.25 | 0.01 |
| Eye size | 0.6 | 1.4 | 0.01 |
| Eye spacing | 0.7 | 1.3 | 0.01 |
| Eye height | -0.25 | 0.25 | 0.01 |
| Eye rotation | -30 degrees | 30 degrees | 1 degree |
| Nose size | 0.6 | 1.4 | 0.01 |
| Nose height | -0.2 | 0.2 | 0.01 |
| Mouth width | 0.6 | 1.4 | 0.01 |
| Mouth height | -0.25 | 0.25 | 0.01 |

Colors must use validated CSS hex color strings in `#RRGGBB` format.

Scale and position controls use dimensionless normalized values. `eyes.rotation` is stored in degrees for readable persistence and converted to radians only by the renderer.

---

## 9. Procedural Geometry Strategy

The MVP should use primitive and simple generated geometry only.

### Head

Use a sphere or low-complexity sphere-like shape.

Example:

```tsx
<sphereGeometry args={[1, 32, 32]} />
```

Apply face shape with scale:

```ts
head.scale.x = config.face.width
head.scale.y = config.face.height
```

The head should be slightly oversized relative to the body to preserve the Mii-like style.

### Eyes

Eyes may use one of these strategies:

- small flattened spheres
- planes with simple geometry
- ShapeGeometry

For MVP, use flattened spheres or planes.

Eye presets should mainly change:

- scale X/Y
- rotation
- geometry type if necessary

All eye presets must still respond to the same size, spacing, height, and rotation parameters.

### Eyebrows

Eyebrows are a fixed visual feature in the MVP. They should remain a separate renderer component but do not require AvatarConfig fields or editor controls.

### Nose

Use simple primitives:

- small sphere
- cone
- rounded capsule-like form

Different presets should be visually distinct but simple.

### Mouth

Prefer simple geometric shapes instead of textures.

Possible approaches:

- thin capsule
- ShapeGeometry curve
- torus section
- small plane with custom vertices

Mouth geometry must support vertical scaling for talking animation.

### Hair

Hair should be composed from primitive meshes grouped together.

Examples:

- hemisphere cap
- several spheres / blobs
- simple cones or capsules for spikes

Each hairstyle should be a React component:

```text
Hair01
Hair02
Hair03
```

Avoid procedural algorithms that are difficult to understand in the first iteration.

### Torso

Use capsule, rounded box, or sphere-scaled geometry.

### Arms

Use a hierarchy:

```text
ShoulderPivot
└── UpperArm
    └── ElbowPivot
        └── Forearm
            └── Hand
```

This is critical for the wave animation.

### Legs

Simple capsules or cylinders are sufficient.

### Clothing

Do not simulate actual cloth.

Clothing should be represented by geometry layered over or replacing body geometry.

For the first three clothing presets, vary shape and color rather than creating highly detailed pieces.

The top has three selectable presets and a configurable color. Pants use one fixed shape with a configurable `bottomColor`.

Avoid overlapping coplanar surfaces that cause z-fighting.

---

## 10. Avatar Component Structure

Suggested structure:

```tsx
<Avatar>
  <Head>
    <Hair />
    <Eyes />
    <Eyebrows />
    <Nose />
    <Mouth />
  </Head>

  <Body>
    <Torso />
    <LeftArm />
    <RightArm />
    <LeftLeg />
    <RightLeg />
  </Body>
</Avatar>
```

Keep each feature isolated in its own component.

Avoid putting the entire character into one 500-line component.

---

## 11. Animation Strategy

No imported animation clips are needed.

Use procedural animation with object rotations and `useFrame`.

### Idle

Idle should be subtle.

Possible effects:

- slight vertical breathing motion
- tiny torso sway
- slow head movement
- occasional blink

Do not over-animate.

### Wave

Wave sequence:

```text
idle
→ raise right upper arm
→ bend elbow
→ oscillate forearm / hand
→ lower arm
→ return to idle
```

Use shoulder and elbow pivots.

The animation should return to idle automatically.

Wave is a one-shot action. Ignore additional Wave clicks until the current sequence finishes. Talking may continue during the wave.

### Talk

For the prototype, talking is not phoneme-based.

Animate mouth opening using an oscillating scale.

Example concept:

```ts
mouth.scale.y = 0.5 + Math.abs(Math.sin(time * 9)) * 0.8
```

Optionally combine with subtle head movement.

Talk mode should stop cleanly and return the mouth to its default shape.

The Talk button is a toggle: the first click starts repeated mouth movement and the next click stops it.

### Blink

Blink can periodically scale the eyes vertically.

The blink timing should have slight randomness so it does not look robotic.

Random blink scheduling must begin on the client at runtime and must not affect server-rendered markup.

### Reduced motion and cleanup

Respect `prefers-reduced-motion` by disabling idle sway and using reduced-amplitude, non-looping feedback for user-triggered animations where practical.

Animation code must restore all affected transforms after Talk stops, Wave finishes, Reset runs, or a related preset changes.

---

## 12. Scene Setup

Use a simple studio-like scene.

Recommended:

- PerspectiveCamera
- OrbitControls
- ambient light
- directional light
- neutral background
- shadow-catching ground plane if cheap enough

Default camera should show the full character.

Add a UI option to switch between:

- Full body view
- Face / portrait view

Camera switching can be implemented by changing camera position and target.

Define one fixed camera position and OrbitControls target for each view. Transition between them briefly and smoothly, then allow normal orbit interaction again. Switching views may reset the prior orbit angle to keep behavior predictable.

Do not create separate avatar implementations for portrait and full-body mode.

The Canvas must be loaded client-side with a lightweight loading placeholder. Provide a clear fallback when WebGL is unavailable or the Canvas throws an error; the editor page itself should remain usable.

Use the Next.js App Router. The Canvas and interactive editor are client components, and localStorage must only be accessed after client hydration. Prefer a client-only dynamic import for the Canvas rather than making the entire page a client component.

---

## 13. Editor UI

Desktop-first layout:

```text
┌──────────────────────────────────────────┐
│                 Header                   │
├──────────────────────┬───────────────────┤
│                      │                   │
│      3D Avatar       │   Editor Panel    │
│                      │                   │
│                      │ Face              │
│                      │ Hair              │
│                      │ Eyes              │
│                      │ Nose              │
│                      │ Mouth             │
│                      │ Clothes           │
│                      │                   │
├──────────────────────┴───────────────────┤
│ Save  Reset  Wave  Talk  Face/Body View │
└──────────────────────────────────────────┘
```

Suggested editor tabs:

- Face
- Hair
- Eyes
- Nose
- Mouth
- Body
- Clothes

Each tab should use simple controls:

- preset buttons
- range sliders
- color inputs / swatches

Every input must have an accessible label, visible keyboard focus, and keyboard-operable behavior.

Responsive behavior:

- At widths of 900px and above, use the two-column canvas/editor layout.
- From 768px to 899px, stack the canvas and editor vertically.
- Widths below 768px are not part of the MVP support target.

The UI does not need to be highly polished yet.

Prioritize fast iteration and predictable behavior.

The Save button writes the current config to a named localStorage library entry. A saved-character selector loads individual entries. The last saved or explicitly loaded entry restores automatically on page startup.

Reset changes only the in-memory config. It does not overwrite the saved config until the user presses Save.

---

## 14. Local Persistence

### Socrates route extension

The dedicated `/socrates` route shares renderer/editor components with `/` through a context-scoped store. It adds a character kind, beard style/color, philosopher hair presets, robe presets, and Socrates-specific defaults. The original route and existing Mii saves remain supported.

Socrates uses `socrates-avatar-library-v1`; Mii continues using the keys described below. Backups include a `characterKind` field and reject cross-kind imports. Old untagged backups are treated as Mii. Reset/New restore the defaults for the current route. Chatbot functionality is out of scope.

The user expanded Milestone 6 to multiple named characters. Use the library key:

```text
mii-avatar-library-v1
```

Store a versioned library with an active entry ID and independent named AvatarConfig snapshots:

```ts
type AvatarLibrary = {
  version: 1;
  activeId: string | null;
  entries: Array<{
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    config: AvatarConfig;
  }>;
};
```

On page load:

1. Wait until client hydration is complete.
2. Read localStorage.
3. Parse the JSON inside a try/catch.
4. Reject unknown versions or data that is not object-like and fall back to the full default config.
5. For version 1 data, repair missing or invalid individual fields using their default values and clamp out-of-range numeric values.
6. Validate the normalized result with Zod, including version, preset names, `#RRGGBB` colors, and numeric ranges, before applying it.

Catch localStorage access, parsing, quota, and security errors. A read failure should fall back to defaults. A write failure should preserve the current in-memory avatar and show a non-blocking error message.

Changes are not autosaved. Refreshing restores the last explicitly saved config. Reset changes the current avatar to defaults but does not overwrite localStorage until Save is pressed.

Support Save (overwrite selected), Save As (append), New, Load, Delete, and Reset. Confirm deletion and discarding unsaved edits. Reset preserves the selected save; only a subsequent Save overwrites it. New clears the selection without deleting existing saves.

Backups are versioned JSON files. Export the current avatar (including unsaved changes) or all saved entries. Imports append with fresh IDs and never replace existing entries. Files larger than 2 MB or with unknown backup versions are rejected.

If the library key is absent, read the legacy `mii-avatar-config-v1` key. Migrate it into the library on the next explicit write without deleting the legacy key. Preserve valid records when individual library entries are damaged. Reject stale writes when another tab has changed the library since it was read.

The version field exists so migrations can be added later. Browser-local data is scoped to the origin and does not sync between devices; use backups to move between localhost and the deployed domain.

---

## 15. Suggested Folder Structure

```text
src/
├── app/
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── avatar/
│   │   ├── AvatarCanvas.tsx
│   │   ├── AvatarCanvasErrorBoundary.tsx
│   │   ├── Avatar.tsx
│   │   ├── Head.tsx
│   │   ├── Eyes.tsx
│   │   ├── Nose.tsx
│   │   ├── Mouth.tsx
│   │   ├── Torso.tsx
│   │   ├── Arm.tsx
│   │   ├── Leg.tsx
│   │   ├── Hair.tsx
│   │   └── hair/
│   │       ├── Hair01.tsx
│   │       ├── Hair02.tsx
│   │       └── Hair03.tsx
│   │
│   └── editor/
│       ├── AvatarEditor.tsx
│       ├── FacePanel.tsx
│       ├── HairPanel.tsx
│       ├── EyesPanel.tsx
│       ├── NosePanel.tsx
│       ├── MouthPanel.tsx
│       ├── BodyPanel.tsx
│       └── ClothesPanel.tsx
│
├── store/
│   └── avatarStore.ts
│
├── lib/
│   ├── avatarDefaults.ts
│   ├── avatarControls.ts
│   ├── avatarSchema.ts
│   └── storage.ts
│
└── types/
    └── avatar.ts
```

---

## 16. Milestones

### Milestone 1: Project Scaffold

Goal:

- Next.js app runs
- React Three Fiber scene renders
- Camera and lights work

Acceptance criteria:

- Browser shows a basic 3D scene
- Orbit controls work
- No console errors

---

### Milestone 2: Base Avatar

Goal:

Create the full procedural avatar using primitives.

Acceptance criteria:

- Head
- Torso
- Two arms
- Two hands
- Two legs
- Eyes
- Nose
- Mouth
- Basic hair

Avatar should visually read as a stylized human character.

---

### Milestone 3: Live Face Customization

Goal:

Implement the core Mii-like editor.

Acceptance criteria:

Sliders update the avatar immediately for:

- face width
- face height
- eye size
- eye spacing
- eye height
- eye rotation
- nose size
- nose height
- mouth width
- mouth height

There should be no need to reload the page.

---

### Milestone 4: Presets and Colors

Goal:

Implement selectable visual presets.

Acceptance criteria:

- 3 hair styles
- 3 eye styles
- 3 nose styles
- 3 mouth styles
- 3 top styles
- skin color
- hair color
- eye color
- top color
- bottom color

Changing one category must not reset unrelated settings.

---

### Milestone 5: Animation

Goal:

Implement simple personality and motion.

Acceptance criteria:

- subtle idle animation
- occasional blink
- Wave button triggers a full wave and returns to idle
- Talk button triggers repeated mouth movement
- stopping Talk restores normal mouth shape
- Talk toggles independently from Wave
- repeated Wave clicks during an active wave are ignored
- animations leave no stale transforms after completing, stopping, resetting, or changing presets

---

### Milestone 6: Local Persistence

Goal:

Persist avatar locally.

Acceptance criteria:

- Save writes AvatarConfig to localStorage
- Refresh restores the last explicitly saved avatar
- Unsaved changes are discarded by refresh
- Reset restores defaultAvatarConfig in memory without overwriting the saved config
- Saving after Reset persists defaultAvatarConfig
- Invalid stored data does not crash the app
- Same-version partial data is repaired from defaults and out-of-range values are clamped
- Unknown versions fall back to defaultAvatarConfig
- Storage failures show a non-blocking error and do not destroy the in-memory config
- Multiple named avatars can be saved, loaded, renamed by saving, duplicated, and deleted independently
- Refresh restores the last saved or explicitly loaded library entry
- JSON backup export/import supports migration between browsers without overwriting existing saves
- Stale-tab writes do not silently overwrite newer library data

---

### Milestone 7: Prototype Cleanup

Goal:

Prepare the project for evaluation.

Acceptance criteria:

- no major TypeScript errors
- no obvious console errors
- avatar remains usable after repeated configuration changes
- stable 30+ FPS during normal interaction on the defined reference setup
- two-column layout at 900px and above
- stacked, usable layout from 768px to 899px
- labeled, keyboard-operable controls with visible focus states
- loading, WebGL unavailable, and Canvas error states are usable
- reduced-motion preferences are respected
- code structure matches this spec approximately

---

## 17. Performance Constraints

The prototype should stay lightweight.

Guidelines:

- Avoid huge geometry segment counts
- Prefer shared materials where possible
- Avoid recreating geometry every render
- Use `useMemo` for reusable geometries/materials when helpful
- Avoid unnecessary React rerenders inside the Canvas
- Keep shadows optional if they significantly reduce FPS
- Do not introduce post-processing in MVP
- Do not introduce physics libraries

Target:

- Test at 1920x1080 on an ordinary modern laptop with the renderer pixel ratio capped at 1.5.
- Normal orbiting and editor interaction must remain stable at 30+ FPS.
- 60 FPS is desirable but is not a hard acceptance requirement.

---

## 18. Verification Strategy

Every completed milestone must pass the relevant automated checks before manual browser verification.

Required project-level checks:

- ESLint
- TypeScript typecheck
- production build
- unit tests for the Zustand store
- unit tests for AvatarConfig validation, repair, and range clamping
- unit tests for localStorage success and failure behavior
- one browser smoke test covering initial render, a customization change, Save, refresh restore, and Reset

Manual verification must cover visual quality, camera controls, all presets, animation cleanup, responsive layouts, keyboard operation, reduced motion, and WebGL/error fallbacks.

---

## 19. Implementation Rules for the Coding Agent

1. Start with the smallest working vertical slice.
2. Do not introduce Blender or GLB assets.
3. Do not replace procedural geometry with external models.
4. Do not introduce a backend.
5. Do not build authentication.
6. Do not over-engineer the state layer.
7. Do not create a generic plugin system.
8. Keep AvatarConfig serializable and renderer-independent.
9. Keep avatar feature components separated.
10. Prefer readable geometry code over clever procedural algorithms.
11. Use TypeScript strictly enough to catch config errors.
12. Build the avatar first, then editor controls, then animations, then persistence.
13. After each completed and verified milestone, create one incremental commit if working in a git repository. Preserve unrelated user changes and never overwrite them.
14. After each milestone, run the relevant automated checks and verify the browser manually before continuing.
15. Treat this plan and other text files as UTF-8; PowerShell commands that read them should specify UTF-8 explicitly when needed.

---

## 20. Suggested Agent Execution Order

The coding agent should execute approximately in this order:

```text
1. Create Next.js + TypeScript project
2. Install React Three Fiber, Drei, Three.js, Zustand
3. Create AvatarConfig types, defaults, control metadata, and Zod validation
4. Create Zustand store
5. Create the client-only AvatarCanvas, loading state, and error fallbacks
6. Build base avatar with primitives
7. Add head customization
8. Add eyes / nose / mouth controls
9. Add three hair styles
10. Add body and clothing controls
11. Add editor UI
12. Add wave animation
13. Add talk animation
14. Add blink / idle animation
15. Add explicit save, startup hydration, reset, validation, and storage error handling
16. Add portrait/full-body camera toggle
17. Add automated tests and complete manual accessibility, responsive, animation, and visual verification
```

Do not begin with styling.

The avatar should be functional before the UI is polished.

---

## 21. Definition of Done

The prototype is considered complete when a user can:

1. Open the site.
2. See a full-body stylized 3D avatar.
3. Rotate the view.
4. Switch to a face-focused view.
5. Change face proportions using sliders.
6. Choose from multiple hair, eye, nose, mouth, and clothing presets.
7. Change colors.
8. Trigger a wave.
9. Trigger talking mouth movement.
10. See the avatar blink and idle naturally.
11. Change the top and fixed pants colors.
12. Save the avatar explicitly.
13. Refresh the browser.
14. See the last saved avatar restored while unsaved changes are discarded.
15. Reset the in-memory avatar to defaults without silently overwriting the saved avatar.
16. Use every editor control with a keyboard and visible focus indication.
17. Receive a usable fallback instead of a broken page if the 3D canvas cannot initialize.

Everything above should work without Blender, external 3D models, a database, or server-side avatar generation.

---

## 22. Future Phase, Not Part of Prototype

If this prototype validates the product direction, the next phase may introduce:

- external GLB assets
- Blender or outsourced 3D art pipeline
- better clothing
- more hairstyles
- skeletal rigging
- reusable animation clips
- actual lip sync / visemes
- user accounts
- cloud persistence
- avatar sharing
- thumbnail generation
- asset CDN
- mobile optimization

The current architecture should keep AvatarConfig stable enough that the procedural renderer can later be replaced with a richer GLB-based renderer without redesigning the entire product.
