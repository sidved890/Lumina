# SignBridge

SignBridge is a polished, camera-based accessibility MVP for hackathon demos. It recognizes a small, honest set of ASL-style fingerspelling and gesture shapes in the browser, converts stable predictions into readable text, and presents the output in a large conversation-friendly interface for community spaces.

## What it does

- Uses the webcam in the browser.
- Runs MediaPipe Hand Landmarker locally to extract hand landmarks in real time.
- Feeds those landmarks into a swappable gesture prediction layer.
- Applies temporal smoothing and commit cooldowns so letters are not spammed into the output.
- Supports transcript actions for `Space`, `Delete`, `Clear`, and `Speak`.
- Falls back to a demo predictor if camera permissions or model loading fail.
- Prefers silence over false positives when no hand is visible.

## Realistic scope

This build does **not** claim full ASL sentence translation.

The downloaded Kaggle file in this repo is `WLASL_v0.3.json`, which contains:

- top-level entries with `gloss` and `instances`
- per-instance metadata fields like `bbox`, `fps`, `frame_start`, `frame_end`, `source`, `split`, `url`, `variation_id`, and `video_id`

That means the JSON is a **video annotation index**, not a ready-to-run browser model or landmark dataset. For that reason, the current MVP is positioned honestly as:

- `ASL alphabet recognition prototype`
- `gesture-to-text assistant`
- `fingerspelling assistant`

Current live prototype coverage:

- `A`
- `B`
- `C`
- `D`
- `I`
- `L`
- `Y`
- `ILY`

## Dataset usage

The Kaggle dataset is used in two ways:

1. To inspect and document the real schema so the product scope stays honest.
2. To define the next training step from annotated video metadata to landmark samples and a classifier artifact.

The app ships with `scripts/inspect-wlasl.mjs`, which reads `WLASL_v0.3.json` and regenerates `data/wlasl-summary.json`.

Run it with:

```bash
npm run inspect:data
```

The repo now also includes a first training scaffold:

```bash
npm run build:manifest
npm run train:model
```

That pipeline:

- extracts a smaller manifest of WLASL video references into `data/training/wlasl-training-manifest.json`
- expects collected landmark samples in `data/training/landmark-samples.json`
- trains a centroid classifier into `public/models/signbridge-centroid-model.json`

## Architecture choice

Because the JSON does not include landmark tensors, images, or local sequences, the best realistic MVP architecture is:

- browser-side hand landmark extraction with MediaPipe
- lightweight classifier abstraction for gesture prediction
- stronger smoothing, empty-frame resets, and commit cooldown logic in the UI session layer
- demo fallback predictor for reliability during judging

The classifier interface is intentionally isolated so a trained landmark model can replace the heuristic recognizer later without rewriting the UI. If `public/models/signbridge-centroid-model.json` exists, the app will automatically load it and prefer it over the heuristic predictor.

## Local development

Install dependencies:

```bash
npm install
```

Run the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build for production

```bash
npm run build
npm run start
```

## Vercel deployment

This project is Vercel-ready:

- Next.js App Router
- no required server-side API routes
- browser-side inference only
- no required environment variables for the MVP

Deploy with Vercel by importing the repo or by using:

```bash
vercel
```

## Important implementation notes

- MediaPipe assets are loaded client-side from the official CDN/model hosting paths.
- Demo mode is manual now. The app no longer auto-loops mock predictions when no hand is present.
- If camera access is blocked or model initialization fails, you can still turn demo mode on explicitly for the pitch.
- The UI is optimized for laptop demos with large type, high contrast, and keyboard-friendly transcript controls.

## Limitations

- Current recognition coverage is intentionally small unless you add a trained centroid model.
- Recognition quality depends on lighting, hand framing, camera angle, and gesture clarity.
- The Kaggle JSON alone is not sufficient for true production-grade ASL translation.
- Full vocabulary expansion would require offline preprocessing, landmark extraction or model training, and evaluation across many signed examples.

## Next steps

- Expand the manifest builder to target a larger supported glossary.
- Collect normalized landmarks from real WLASL clips or a dedicated capture flow and train beyond centroid baselines.
- Add sequence-aware decoding for repeated letters and transitions.
- Expand beyond letters into a validated set of community-use signs with careful UX copy around confidence and uncertainty.
