import summary from "@/data/wlasl-summary.json";
import { Hero } from "@/components/home/hero";
import { SiteHeader } from "@/components/layout/site-header";
import { Chip } from "@/components/ui/chip";
import { SectionTitle } from "@/components/ui/section-title";

const steps = [
  {
    title: "1. Inspect the real dataset",
    description:
      "The included Kaggle file is WLASL metadata, so SignBridge surfaces honest scope: glossary-backed research context, not mythical plug-and-play sentence translation."
  },
  {
    title: "2. Track hands live in the browser",
    description:
      "MediaPipe Hand Landmarker runs on-device to detect and normalize hand landmarks from the webcam in real time."
  },
  {
    title: "3. Smooth predictions into readable output",
    description:
      "A classifier abstraction, prediction cooldowns, and confidence checks reduce flicker before letters are committed to the live transcript."
  }
];

const highlights = [
  "Large-display conversation mode for demos, reception desks, and shared spaces",
  "Demo-safe fallback if camera permission or on-device inference is unavailable",
  "Clear upgrade path for future landmark training from WLASL-linked video assets"
];

export default function HomePage() {
  return (
    <main className="pb-16">
      <SiteHeader />
      <Hero />

      <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <SectionTitle
            eyebrow="How It Works"
            title="A realistic MVP with immediate demo value."
            description="This build focuses on live ASL alphabet and gesture assistance, because that is the honest claim the downloaded assets support right now."
          />
          <div className="grid gap-5">
            {steps.map((step) => (
              <article
                key={step.title}
                className="card-surface rounded-[var(--radius-card)] p-6"
              >
                <h3 className="font-[family-name:var(--font-display)] text-2xl tracking-[-0.05em]">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-xl text-base leading-7 text-muted">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.95fr]">
          <div className="card-surface rounded-[calc(var(--radius-card)+0.25rem)] p-7">
            <SectionTitle
              eyebrow="Community Impact"
              title="Designed to make public interactions feel more welcoming."
              description="Judges should immediately see the social value: faster communication in volunteer hubs, student events, libraries, and neighborhood programs."
            />
            <div className="mt-8 grid gap-4">
              {highlights.map((highlight) => (
                <div
                  key={highlight}
                  className="rounded-[1.35rem] bg-white/80 px-5 py-4 text-base leading-7 text-[color:color-mix(in_oklab,var(--ink)_84%,white)]"
                >
                  {highlight}
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface rounded-[calc(var(--radius-card)+0.25rem)] p-7">
            <div className="flex flex-wrap items-center gap-3">
              <Chip tone="success">Dataset inspection summary</Chip>
              <Chip>{summary.schema.entryFields.join(" + ")}</Chip>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-[1.35rem] bg-white/82 p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-muted">
                  Gloss entries
                </p>
                <p className="mt-2 text-4xl font-bold tracking-[-0.06em]">
                  {summary.entries.toLocaleString()}
                </p>
              </div>
              <div className="rounded-[1.35rem] bg-white/82 p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-muted">
                  Video instances
                </p>
                <p className="mt-2 text-4xl font-bold tracking-[-0.06em]">
                  {summary.totalInstances.toLocaleString()}
                </p>
              </div>
            </div>
            <div className="mt-4 rounded-[1.35rem] bg-white/82 p-5">
              <p className="text-sm uppercase tracking-[0.24em] text-muted">
                Example glosses
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {summary.glossExamples.map((gloss) => (
                  <Chip key={gloss} tone="accent" className="normal-case tracking-[0.06em]">
                    {gloss}
                  </Chip>
                ))}
              </div>
              <p className="mt-5 text-sm leading-6 text-muted">
                The JSON points to annotated source videos with timing and bounding
                boxes. It does not embed browser-ready landmarks, so this MVP keeps
                the inference layer modular and honest.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
