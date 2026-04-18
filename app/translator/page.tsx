import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { LiveTranslator } from "@/components/translator/live-translator";
import { Chip } from "@/components/ui/chip";

export default function TranslatorPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-8 pb-16 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.22em] text-muted"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to overview
          </Link>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Chip tone="accent">Live accessibility demo</Chip>
              <Chip>ASL alphabet prototype</Chip>
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-5xl tracking-[-0.06em] text-balance">
              SignBridge Translator
            </h1>
            <p className="max-w-3xl text-lg leading-8 text-muted">
              A stage-ready fingerspelling assistant powered by browser-side hand
              landmarks, prediction smoothing, and a graceful demo fallback.
            </p>
          </div>
        </div>
      </div>

      <section className="mt-8">
        <LiveTranslator />
      </section>
    </main>
  );
}
