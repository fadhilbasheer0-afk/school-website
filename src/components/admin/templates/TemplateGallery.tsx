"use client";

import React, { useState, useMemo, useTransition } from "react";
import Link from "next/link";
import {
  Sparkles,
  Check,
  Search,
  Eye,
  X,
  Palette,
  ArrowRight,
  GraduationCap,
  Layers,
  Monitor,
  Tablet,
  Smartphone,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import {
  WEBSITE_TEMPLATES,
  TEMPLATE_CATEGORIES,
  type WebsiteTemplate,
} from "@/lib/templates";
import { applyWebsiteTemplate } from "@/lib/admin/actions/templates";
import { useToast } from "@/components/admin/ui";
import type { SchoolTheme } from "@/lib/tenant";

interface TemplateGalleryProps {
  currentTheme: SchoolTheme;
  schoolName: string;
  schoolSlug?: string;
}

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  currentTheme,
  schoolName,
  schoolSlug = "default",
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All Templates");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [previewTemplate, setPreviewTemplate] = useState<WebsiteTemplate | null>(null);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [activeTemplateId, setActiveTemplateId] = useState<string>(
    currentTheme.templateId || "classic-oxford"
  );
  const [isApplying, startTransition] = useTransition();
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const { toast } = useToast();

  // Filter templates based on category and search query
  const filteredTemplates = useMemo(() => {
    return WEBSITE_TEMPLATES.filter((template) => {
      const matchesCategory =
        selectedCategory === "All Templates" || template.category === selectedCategory;

      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      return (
        template.name.toLowerCase().includes(q) ||
        template.description.toLowerCase().includes(q) ||
        template.tagline.toLowerCase().includes(q) ||
        template.badge.toLowerCase().includes(q) ||
        template.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        template.bestFor.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  // Handle applying template
  const handleApply = (template: WebsiteTemplate) => {
    setApplyingId(template.id);
    startTransition(async () => {
      const res = await applyWebsiteTemplate(template.id);
      setApplyingId(null);
      if (res.ok) {
        setActiveTemplateId(template.id);
        toast(`Applied "${template.name}" successfully! Your website now uses this design.`, "success");
      } else {
        toast(res.error || "Failed to apply template.", "error");
      }
    });
  };

  const activeTemplate = useMemo(() => {
    return (
      WEBSITE_TEMPLATES.find((t) => t.id === activeTemplateId) ||
      WEBSITE_TEMPLATES[0]
    );
  }, [activeTemplateId]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* ────────────────────────────────────────────────────────── */}
      {/* 1. Header Banner & Current Active Design Callout           */}
      {/* ────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 p-6 md:p-10 shadow-2xl">
        <div
          className="absolute -right-20 -top-20 w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: activeTemplate.accentColor }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>30 Handcrafted Institutional Website Designs</span>
            </div>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">
              Website Templates & Themes
            </h1>
            <p className="text-sm md:text-base text-slate-300 mt-2 leading-relaxed">
              Every school is unique. Transform your institution’s website with 30 distinct visual
              identities, custom typography, color harmonies, and layout rhythms with 1 click.
            </p>
          </div>

          {/* Active Design Badge Box */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center gap-4 shrink-0 shadow-lg">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shadow-md shrink-0"
              style={{ backgroundColor: activeTemplate.primaryColor }}
            >
              <GraduationCap className="w-6 h-6" style={{ color: activeTemplate.accentColor }} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] uppercase font-extrabold tracking-wider text-slate-400">
                  Currently Active
                </span>
              </div>
              <h3 className="font-extrabold text-sm text-white">{activeTemplate.name}</h3>
              <p className="text-xs text-slate-400 capitalize">{activeTemplate.category}</p>
            </div>
            <Link
              href="/admin/visual-editor"
              className="ml-2 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1 shrink-0"
            >
              <span>Live Edit</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 2. Search, Filter Pills & Category Bar                      */}
      {/* ────────────────────────────────────────────────────────── */}
      <div className="space-y-4">
        {/* Search input and counter */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, features, or style (e.g. STEM, Oxford, Montessori)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
            <span>Showing</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-extrabold border border-amber-500/20">
              {filteredTemplates.length} of {WEBSITE_TEMPLATES.length}
            </span>
            <span>unique designs</span>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {TEMPLATE_CATEGORIES.map((cat) => {
            const count =
              cat === "All Templates"
                ? WEBSITE_TEMPLATES.length
                : WEBSITE_TEMPLATES.filter((t) => t.category === cat).length;
            const isSelected = selectedCategory === cat;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold shrink-0 transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-md scale-105"
                    : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected
                      ? "bg-amber-500 text-slate-950 font-black"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 3. Grid of 30 Website Template Cards                        */}
      {/* ────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => {
          const isActive = template.id === activeTemplateId;
          const isCurrentApplying = applyingId === template.id;

          return (
            <div
              key={template.id}
              className={`group flex flex-col rounded-3xl bg-white dark:bg-slate-900 border transition-all duration-200 overflow-hidden shadow-sm hover:shadow-xl ${
                isActive
                  ? "border-amber-500 ring-2 ring-amber-500/20 shadow-amber-500/5"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-700"
              }`}
            >
              {/* Visual Mockup Header */}
              <div
                className={`relative p-5 h-48 flex flex-col justify-between overflow-hidden bg-gradient-to-br ${template.previewBgGradient}`}
                style={{
                  fontFamily:
                    template.fontFamily === "serif" || template.fontFamily === "playfair"
                      ? "Georgia, serif"
                      : template.fontFamily === "mono"
                      ? "monospace"
                      : "sans-serif",
                }}
              >
                {/* Background Pattern Overlay */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

                {/* Top Badge and Active Pill */}
                <div className="relative z-10 flex items-center justify-between">
                  <span
                    className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md"
                    style={{
                      backgroundColor: template.accentColor,
                      color: "#0f172a",
                    }}
                  >
                    {template.badge}
                  </span>

                  {isActive ? (
                    <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 shadow-md">
                      <Check className="w-3 h-3" />
                      <span>Active</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-300 bg-black/40 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-white/10">
                      {template.layoutStyle.aestheticTag}
                    </span>
                  )}
                </div>

                {/* Mockup Simulated Hero Header */}
                <div className="relative z-10 space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold text-white shadow"
                      style={{ backgroundColor: template.primaryColor }}
                    >
                      <GraduationCap className="w-3 h-3" />
                    </span>
                    <span className="text-xs font-bold text-white/90 truncate tracking-tight">
                      {schoolName}
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-white leading-tight line-clamp-2 drop-shadow-sm">
                    {template.heroHeadline}
                  </h4>
                  <p className="text-[11px] text-slate-300 line-clamp-1 opacity-90">
                    {template.heroSubtitle}
                  </p>
                </div>

                {/* Bottom Color Swatches Bar */}
                <div className="relative z-10 flex items-center justify-between pt-2 border-t border-white/10 text-[10px] text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/40 shadow-sm"
                      style={{ backgroundColor: template.primaryColor }}
                      title={`Primary: ${template.primaryColor}`}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/40 shadow-sm"
                      style={{ backgroundColor: template.secondaryColor }}
                      title={`Secondary: ${template.secondaryColor}`}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/40 shadow-sm"
                      style={{ backgroundColor: template.accentColor }}
                      title={`Accent: ${template.accentColor}`}
                    />
                    <span className="text-[10px] text-slate-300 ml-1 font-mono uppercase">
                      {template.fontFamily}
                    </span>
                  </div>
                  <span className="text-[10px] text-amber-400 font-semibold truncate max-w-[130px]">
                    {template.statsLabel}
                  </span>
                </div>
              </div>

              {/* Card Body Details */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors">
                      {template.name}
                    </h3>
                  </div>
                  <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    {template.tagline}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                    {template.description}
                  </p>
                </div>

                {/* Tags & Best For */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                  <div className="flex flex-wrap gap-1.5">
                    {template.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    <strong className="text-slate-700 dark:text-slate-300">Best for: </strong>
                    {template.bestFor}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPreviewTemplate(template)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>

                  <button
                    type="button"
                    disabled={isActive || isApplying}
                    onClick={() => handleApply(template)}
                    className={`w-full py-2 px-3 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 shadow transition-all ${
                      isActive
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 cursor-default"
                        : "bg-amber-500 hover:bg-amber-400 text-slate-950 active:scale-95"
                    }`}
                  >
                    {isCurrentApplying ? (
                      <span>Applying...</span>
                    ) : isActive ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Apply Design</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 4. Full Live Simulation Preview Modal                       */}
      {/* ────────────────────────────────────────────────────────── */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex flex-col p-2 md:p-6 animate-in fade-in duration-200">
          <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            {/* Modal Control Bar */}
            <div className="p-4 px-6 border-b border-slate-800 flex items-center justify-between gap-4 bg-slate-950 shrink-0">
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold"
                  style={{ backgroundColor: previewTemplate.primaryColor }}
                >
                  <GraduationCap className="w-5 h-5" style={{ color: previewTemplate.accentColor }} />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                    <span>{previewTemplate.name}</span>
                    <span
                      className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: previewTemplate.accentColor, color: "#0f172a" }}
                    >
                      {previewTemplate.badge}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">{previewTemplate.tagline}</p>
                </div>
              </div>

              {/* Device Mode Switcher */}
              <div className="hidden sm:flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`p-1.5 rounded-lg text-xs flex items-center gap-1 ${
                    previewDevice === "desktop" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
                  }`}
                  title="Desktop View"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("tablet")}
                  className={`p-1.5 rounded-lg text-xs flex items-center gap-1 ${
                    previewDevice === "tablet" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
                  }`}
                  title="Tablet View"
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span>Tablet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={`p-1.5 rounded-lg text-xs flex items-center gap-1 ${
                    previewDevice === "mobile" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
                  }`}
                  title="Mobile View"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleApply(previewTemplate);
                    setPreviewTemplate(null);
                  }}
                  disabled={previewTemplate.id === activeTemplateId || isApplying}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {previewTemplate.id === activeTemplateId ? "Active Template" : "Apply This Design"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Simulated Live Website View */}
            <div className="flex-1 overflow-y-auto bg-slate-950 p-4 md:p-8 flex justify-center">
              <div
                className={`transition-all duration-300 w-full bg-white dark:bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col ${
                  previewDevice === "desktop"
                    ? "max-w-5xl"
                    : previewDevice === "tablet"
                    ? "max-w-2xl"
                    : "max-w-sm"
                }`}
                style={{
                  fontFamily:
                    previewTemplate.fontFamily === "serif" || previewTemplate.fontFamily === "playfair"
                      ? "Georgia, 'Times New Roman', serif"
                      : previewTemplate.fontFamily === "mono"
                      ? "ui-monospace, monospace"
                      : "sans-serif",
                }}
              >
                {/* 1. Header Navigation */}
                <header
                  className="py-4 px-6 border-b border-white/10 flex items-center justify-between"
                  style={{ backgroundColor: previewTemplate.primaryColor }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow font-bold"
                      style={{ backgroundColor: previewTemplate.secondaryColor }}
                    >
                      <GraduationCap className="w-5 h-5" style={{ color: previewTemplate.accentColor }} />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-white leading-none">{schoolName}</h4>
                      <span
                        className="text-[10px] font-semibold uppercase tracking-wider block mt-0.5"
                        style={{ color: previewTemplate.accentColor }}
                      >
                        {previewTemplate.tagline}
                      </span>
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-4 text-xs font-semibold text-slate-300">
                    <span className="text-white">Home</span>
                    <span>About</span>
                    <span>Academics</span>
                    <span>Facilities</span>
                    <span>Admissions</span>
                  </div>

                  <button
                    type="button"
                    className="px-4 py-1.5 rounded-xl font-extrabold text-xs text-slate-950 shadow"
                    style={{ backgroundColor: previewTemplate.accentColor }}
                  >
                    Apply Now
                  </button>
                </header>

                {/* 2. Hero Section */}
                <section
                  className={`py-12 md:py-20 px-6 md:px-12 bg-gradient-to-br ${previewTemplate.previewBgGradient} text-white flex-1 flex flex-col justify-center`}
                >
                  <div className="max-w-3xl space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 border border-white/20">
                      <Sparkles className="w-3.5 h-3.5" style={{ color: previewTemplate.accentColor }} />
                      <span>{previewTemplate.badge} • Admissions Open 2026–27</span>
                    </div>
                    <h1 className="text-2xl md:text-5xl font-black tracking-tight leading-tight">
                      {previewTemplate.heroHeadline}
                    </h1>
                    <p className="text-sm md:text-base text-slate-300 leading-relaxed max-w-2xl">
                      {previewTemplate.heroSubtitle}
                    </p>
                    <div className="flex items-center gap-3 pt-2">
                      <button
                        type="button"
                        className="px-6 py-2.5 rounded-xl font-bold text-xs text-slate-950 shadow-lg"
                        style={{ backgroundColor: previewTemplate.accentColor }}
                      >
                        Explore Curriculum
                      </button>
                      <button
                        type="button"
                        className="px-6 py-2.5 rounded-xl font-bold text-xs text-white border border-white/20 hover:bg-white/10"
                      >
                        Schedule Campus Tour
                      </button>
                    </div>
                  </div>
                </section>

                {/* 3. Statistics Strip */}
                <section
                  className="py-6 px-6 border-y border-white/10 text-white"
                  style={{ backgroundColor: previewTemplate.secondaryColor }}
                >
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                      <span className="text-xl md:text-2xl font-black" style={{ color: previewTemplate.accentColor }}>
                        100%
                      </span>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mt-0.5">
                        University Placement
                      </p>
                    </div>
                    <div>
                      <span className="text-xl md:text-2xl font-black" style={{ color: previewTemplate.accentColor }}>
                        1:8
                      </span>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mt-0.5">
                        Faculty-Student Ratio
                      </p>
                    </div>
                    <div>
                      <span className="text-xl md:text-2xl font-black" style={{ color: previewTemplate.accentColor }}>
                        45+
                      </span>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mt-0.5">
                        AP & Honors Pathways
                      </p>
                    </div>
                    <div>
                      <span className="text-xl md:text-2xl font-black" style={{ color: previewTemplate.accentColor }}>
                        25+
                      </span>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mt-0.5">
                        Championship Titles
                      </p>
                    </div>
                  </div>
                </section>

                {/* 4. Footer Directory */}
                <footer
                  className="p-6 md:p-10 border-t border-white/10 text-slate-400 text-xs"
                  style={{ backgroundColor: previewTemplate.primaryColor }}
                >
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <p className="text-white font-bold">{schoolName}</p>
                      <p className="text-[11px] text-slate-400">{previewTemplate.description}</p>
                    </div>
                    <p className="text-[11px]">
                      © {new Date().getFullYear()} {schoolName}. All rights reserved.
                    </p>
                  </div>
                </footer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
