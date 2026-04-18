import Link from "next/link";

import { AppButton } from "@/components/ui/app-button";
import { Chip } from "@/components/ui/chip";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-5 backdrop-blur md:px-8">
      <Link href="/" className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-ink text-sm font-bold text-white">
          SB
        </div>
        <div>
          <p className="font-[family-name:var(--font-display)] text-xl tracking-[-0.04em]">
            SignBridge
          </p>
          <p className="text-sm text-muted">Camera-based fingerspelling assistant</p>
        </div>
      </Link>
      <nav className="hidden items-center gap-3 md:flex">
        <Chip tone="accent">Hackathon MVP</Chip>
        <AppButton href="/translator" variant="primary">
          Launch Translator
        </AppButton>
      </nav>
    </header>
  );
}
