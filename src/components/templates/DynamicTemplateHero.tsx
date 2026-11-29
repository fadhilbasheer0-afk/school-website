"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  GraduationCap,
  Building,
  Terminal,
  Activity,
  Award,
  Globe,
  Compass,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import type { WebsiteTemplate } from "@/lib/templates";
import type { TenantContext } from "@/lib/tenant";

interface DynamicTemplateHeroProps {
  tenant: TenantContext;
  template: WebsiteTemplate;
  headline: string;
  subtitle: string;
  imageUrl: string;
  ctaLabel?: string;
  ctaUrl?: string;
  isEditMode?: boolean;
  onEditHero?: () => void;
  onEditImage?: () => void;
}

export const DynamicTemplateHero: React.FC<DynamicTemplateHeroProps> = ({
  tenant,
  template,
  headline,
  subtitle,
  imageUrl,
  ctaLabel = "Apply for Admission",
  ctaUrl = "/admissions",
  isEditMode = false,
  onEditHero,
  onEditImage,
}) => {
  const heroStyle = template.layoutStyle.heroStyle;
  const primaryColor = template.primaryColor;
  const accentColor = template.accentColor;
  const secondaryColor = template.secondaryColor;

  // ─────────────────────────────────────────────────────────────────────────
  // VARIANT 1: GRADIENT TECH / CYBER STEM (STEM, Robotics, Polytechnic)
  // ─────────────────────────────────────────────────────────────────────────
  if (heroStyle === "gradient-tech") {
    return (
      <section
        className={`relative overflow-hidden py-16 md:py-28 px-6 md:px-8 border-b border-white/10 bg-gradient-to-br ${template.previewBgGradient}`}
        style={{ backgroundColor: primaryColor }}
      >
        {/* Cyber Grid Lines Overlay */}
        <div className="absolute inset-0 opacity-15 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          <div
            onClick={isEditMode ? onEditHero : undefined}
            className={`lg:col-span-7 space-y-6 ${isEditMode ? "p-3 rounded-2xl hover:ring-2 hover:ring-amber-500/80 cursor-pointer" : ""}`}
          >
            {/* Telemetry Status Bar */}
            <div className="anim-badge inline-flex items-center gap-3 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs font-mono">
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: accentColor }} />
              <span className="text-white font-bold">{template.badge}</span>
              <span className="text-slate-500">•</span>
              <span style={{ color: accentColor }}>SYSTEMS ACTIVE</span>
            </div>

            <h1 className="anim-hero-text text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
              {headline}
            </h1>

            <p className="anim-reveal text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl font-sans">
              {subtitle}
            </p>

            <div className="anim-reveal flex flex-col sm:flex-row items-center gap-4 pt-3">
              <Link href={ctaUrl} className="w-full sm:w-auto">
                <button
                  type="button"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-mono text-xs font-black uppercase tracking-wider text-slate-950 shadow-xl transition-transform hover:scale-105 active:scale-95"
                  style={{ backgroundColor: accentColor }}
                >
                  {ctaLabel}
                </button>
              </Link>
              <Link href="/academics" className="w-full sm:w-auto">
                <button
                  type="button"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-mono text-xs font-bold text-white border border-white/20 hover:bg-white/10 transition-colors"
                >
                  View Research Labs &rarr;
                </button>
              </Link>
            </div>
          </div>

          <div
            onClick={isEditMode ? onEditImage : undefined}
            className={`lg:col-span-5 relative ${isEditMode ? "cursor-pointer group" : ""}`}
          >
            <div
              className="absolute -inset-1 rounded-2xl opacity-40 blur-lg transition duration-500 group-hover:opacity-75"
              style={{ background: `linear-gradient(45deg, ${primaryColor}, ${accentColor})` }}
            />
            <div className="anim-card relative rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl bg-slate-900">
              <img
                src={imageUrl}
                alt={`${tenant.name} Campus Facility`}
                className="w-full aspect-[4/3] object-cover"
              />
              <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/10 flex items-center justify-between text-xs font-mono">
                <span className="text-white font-bold truncate">{tenant.name}</span>
                <span style={{ color: accentColor }}>ONLINE</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // VARIANT 2: FULL-BLEED CINEMATIC (Sports, Boarding, Performing Arts)
  // ─────────────────────────────────────────────────────────────────────────
  if (heroStyle === "full-bleed-cinematic") {
    return (
      <section className="relative min-h-[580px] md:min-h-[640px] flex items-center justify-center py-20 px-6 border-b border-white/10 overflow-hidden">
        {/* Full-bleed background photo */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${imageUrl})` }}
        />
        {/* Darkened gradient wash */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-slate-950/60"
        />

        {/* Centered Glassmorphic Acrylic Card */}
        <div
          onClick={isEditMode ? onEditHero : undefined}
          className={`anim-card relative z-10 max-w-3xl w-full mx-auto text-center p-8 md:p-12 rounded-3xl bg-slate-950/80 backdrop-blur-xl border border-white/20 shadow-2xl space-y-6 ${
            isEditMode ? "hover:ring-2 hover:ring-amber-500/80 cursor-pointer" : ""
          }`}
        >
          <div className="anim-badge inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider text-white mx-auto">
            <Trophy className="w-4 h-4" style={{ color: accentColor }} />
            <span>{template.badge} • Excellence in Leadership</span>
          </div>

          <h1 className="anim-hero-text text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-tight">
            {headline}
          </h1>

          <p className="anim-reveal text-sm md:text-base text-slate-300 leading-relaxed max-w-xl mx-auto">
            {subtitle}
          </p>

          <div className="anim-reveal flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link href={ctaUrl}>
              <button
                type="button"
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider text-slate-950 shadow-2xl transition-all hover:scale-105"
                style={{ backgroundColor: accentColor }}
              >
                {ctaLabel}
              </button>
            </Link>
            <Link href="/about">
              <button
                type="button"
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl font-bold text-xs text-white border border-white/25 hover:bg-white/10 transition-colors"
              >
                Discover Campus Life
              </button>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // VARIANT 3: CARD-STACK (Montessori, Early Childhood, Creative Arts)
  // ─────────────────────────────────────────────────────────────────────────
  if (heroStyle === "card-stack") {
    return (
      <section
        className={`py-16 md:py-24 px-6 md:px-8 border-b border-white/10 bg-gradient-to-br ${template.previewBgGradient}`}
        style={{ backgroundColor: primaryColor }}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div
            onClick={isEditMode ? onEditHero : undefined}
            className={`lg:col-span-7 space-y-6 ${isEditMode ? "p-3 rounded-2xl hover:ring-2 hover:ring-amber-500/80 cursor-pointer" : ""}`}
          >
            <span
              className="anim-badge inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider shadow"
              style={{ backgroundColor: accentColor, color: "#0f172a" }}
            >
              {template.badge}
            </span>

            <h1 className="anim-hero-text text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
              {headline}
            </h1>

            <p className="anim-reveal text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {subtitle}
            </p>

            <div className="anim-reveal flex flex-col sm:flex-row gap-4 pt-2">
              <Link href={ctaUrl}>
                <button
                  type="button"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-3xl font-extrabold text-xs text-slate-950 shadow-lg hover:scale-105 transition-all"
                  style={{ backgroundColor: accentColor }}
                >
                  {ctaLabel}
                </button>
              </Link>
              <Link href="/facilities">
                <button
                  type="button"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-3xl font-bold text-xs text-white border border-white/20 hover:bg-white/10"
                >
                  Tour The Campus
                </button>
              </Link>
            </div>
          </div>

          {/* Layered Card Stack */}
          <div
            onClick={isEditMode ? onEditImage : undefined}
            className={`lg:col-span-5 relative ${isEditMode ? "cursor-pointer" : ""}`}
          >
            <div className="anim-float relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/10 aspect-[4/3] bg-slate-900">
              <img
                src={imageUrl}
                alt={`${tenant.name} Campus`}
                className="w-full h-full object-cover"
              />
            </div>
            {/* Floating Achievement Badge Chip */}
            <div
              className="anim-card absolute -bottom-4 -left-4 p-4 rounded-2xl shadow-2xl border border-white/20 text-white flex items-center gap-3 backdrop-blur-md"
              style={{ backgroundColor: `${secondaryColor}EE` }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-950 font-black shadow"
                style={{ backgroundColor: accentColor }}
              >
                <Award className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-xs block text-white">Award-Winning Program</span>
                <span className="text-[11px] text-slate-300">100% University Acceptance</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // VARIANT 4: CENTERED MINIMAL (Zenith Monochrome, St. Jude Cathedral)
  // ─────────────────────────────────────────────────────────────────────────
  if (heroStyle === "centered-minimal") {
    return (
      <section
        className="py-20 md:py-32 px-6 border-b border-white/10 bg-slate-950 text-white text-center"
        style={{ backgroundColor: primaryColor }}
      >
        <div
          onClick={isEditMode ? onEditHero : undefined}
          className={`max-w-4xl mx-auto space-y-6 ${isEditMode ? "p-4 rounded-2xl hover:ring-2 hover:ring-amber-500/80 cursor-pointer" : ""}`}
        >
          <div className="anim-badge flex items-center justify-center gap-2">
            <span className="h-px w-10 bg-white/30" />
            <span
              className="text-xs uppercase font-extrabold tracking-widest px-2"
              style={{ color: accentColor }}
            >
              {template.badge} • {tenant.name}
            </span>
            <span className="h-px w-10 bg-white/30" />
          </div>

          <h1 className="anim-hero-text text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight max-w-3xl mx-auto">
            {headline}
          </h1>

          <p className="anim-reveal text-sm md:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>

          <div className="anim-reveal flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href={ctaUrl}>
              <button
                type="button"
                className="px-8 py-3 rounded-none font-bold text-xs uppercase tracking-widest text-slate-950 transition-all shadow-md"
                style={{ backgroundColor: accentColor }}
              >
                {ctaLabel}
              </button>
            </Link>
            <Link href="/about">
              <button
                type="button"
                className="px-8 py-3 rounded-none font-bold text-xs uppercase tracking-widest text-white border border-white/30 hover:bg-white/10 transition-colors"
              >
                Learn More
              </button>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // VARIANT 5 (DEFAULT): SPLIT GRID (Classic Oxford, Cambridge, Swiss, Nordic)
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <section
      className={`py-16 md:py-24 px-6 md:px-8 border-b border-white/10 bg-gradient-to-br ${template.previewBgGradient}`}
      style={{ backgroundColor: primaryColor }}
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div
          onClick={isEditMode ? onEditHero : undefined}
          className={`lg:col-span-7 space-y-6 ${isEditMode ? "p-3 rounded-2xl hover:ring-2 hover:ring-amber-500/80 cursor-pointer" : ""}`}
        >
          {/* Admissions Open pill */}
          <div className="anim-badge inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-white">
            <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: accentColor }} />
            <span>Admissions Open for 2026–27</span>
          </div>

          <h1 className="anim-hero-text text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
            {headline}
          </h1>

          <p className="anim-reveal text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            {subtitle}
          </p>

          <div className="anim-reveal flex flex-col sm:flex-row items-center gap-4 pt-2">
            <Link href={ctaUrl} className="w-full sm:w-auto">
              <button
                type="button"
                className="w-full sm:w-auto px-7 py-3 rounded-xl font-extrabold text-xs text-slate-950 shadow-xl transition-transform hover:scale-105 active:scale-95"
                style={{ backgroundColor: accentColor }}
              >
                {ctaLabel}
              </button>
            </Link>
            <Link href="/about" className="w-full sm:w-auto">
              <button
                type="button"
                className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs text-white border border-white/20 hover:bg-white/10 transition-colors"
              >
                Explore Our Campus
              </button>
            </Link>
          </div>
        </div>

        {/* Right Hero Image */}
        <div
          onClick={isEditMode ? onEditImage : undefined}
          className={`lg:col-span-5 w-full ${isEditMode ? "cursor-pointer group" : ""}`}
        >
          <div className="anim-card relative rounded-2xl overflow-hidden shadow-2xl border border-white/20 aspect-[4/3] bg-slate-900">
            <img
              src={imageUrl}
              alt={`${tenant.name} Campus`}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
