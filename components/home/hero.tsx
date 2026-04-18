"use client";

import { motion } from "framer-motion";
import { ArrowRight, Camera, Sparkles, Users } from "lucide-react";

import { AppButton } from "@/components/ui/app-button";
import { Chip } from "@/components/ui/chip";

const stats = [
  { label: "Dataset glosses inspected", value: "2,000" },
  { label: "Video annotations referenced", value: "21k+" },
  { label: "Live demo mode", value: "Browser-side" }
];

export function Hero() {
  return (
    <section className="relative mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-8 md:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:pb-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="space-y-8"
      >
        <div className="space-y-5">
          <Chip tone="accent">Accessibility for community spaces</Chip>
          <h1 className="max-w-4xl font-[family-name:var(--font-display)] text-[clamp(3.75rem,9vw,7.4rem)] leading-[0.9] tracking-[-0.07em] text-balance">
            Turn visible signing into readable conversation.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted sm:text-xl">
            SignBridge is a polished hackathon MVP for live ASL fingerspelling and
            gesture-to-text assistance. It pairs browser-side hand tracking with a
            transparent recognition layer so community centers, front desks, and
            student groups can bridge communication faster.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <AppButton href="/translator" className="gap-2">
            Launch live translator
            <ArrowRight className="h-4 w-4" />
          </AppButton>
          <AppButton href="#how-it-works" variant="secondary">
            See how it works
          </AppButton>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="card-surface rounded-[var(--radius-card)] p-5"
            >
              <p className="text-3xl font-bold tracking-[-0.06em]">{stat.value}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
        className="card-surface rounded-[calc(var(--radius-card)+0.5rem)] p-4 sm:p-6"
      >
        <div className="rounded-[1.5rem] bg-mesh-glow p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.5rem] bg-white/85 p-5">
              <Camera className="h-6 w-6 text-accent" />
              <p className="mt-8 text-2xl font-semibold tracking-[-0.05em]">
                Webcam-first translator
              </p>
              <p className="mt-2 text-sm leading-6 text-muted">
                Live hand landmarks, confidence scoring, temporal smoothing, and a
                demo-safe fallback mode.
              </p>
            </div>
            <div className="rounded-[1.5rem] bg-ink p-5 text-white">
              <Users className="h-6 w-6 text-white/80" />
              <p className="mt-8 text-2xl font-semibold tracking-[-0.05em]">
                Built for public spaces
              </p>
              <p className="mt-2 text-sm leading-6 text-white/72">
                Large text, keyboard actions, speech playback, and a visual status
                system judges can understand instantly.
              </p>
            </div>
          </div>
          <div className="mt-4 rounded-[1.5rem] bg-white/80 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.24em] text-muted">
              <Sparkles className="h-4 w-4" />
              Demo story
            </div>
            <p className="mt-3 max-w-xl text-base leading-7 text-[color:color-mix(in_oklab,var(--ink)_86%,white)]">
              When someone signs a supported letter or gesture, SignBridge converts
              it into clear text that can be read aloud or shared on screen. It
              doesn&apos;t overclaim full ASL translation; it shows a credible,
              expandable bridge for real-world inclusion.
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
