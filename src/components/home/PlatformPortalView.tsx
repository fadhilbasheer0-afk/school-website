"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Shield,
  Sparkles,
  Search,
  ExternalLink,
  ArrowRight,
  School,
  Lock,
  Layers,
  Palette,
  CheckCircle2,
  Users,
  Compass,
  Building,
} from "lucide-react";
import { WEBSITE_TEMPLATES } from "@/lib/templates";

export interface PlatformSchoolItem {
  id: string;
  name: string;
  slug: string;
  motto: string | null;
  logoUrl: string | null;
  primaryColor: string | null;
  accentColor: string | null;
  address?: string | null;
}

interface PlatformPortalViewProps {
  schools: PlatformSchoolItem[];
}

export const PlatformPortalView: React.FC<PlatformPortalViewProps> = ({ schools }) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSchools = schools.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      (s.motto && s.motto.toLowerCase().includes(q)) ||
      s.slug.toLowerCase().includes(q)
    );
  });

  return (
    <div className="w-full bg-slate-950 text-white min-h-screen flex flex-col font-sans">
      {/* ────────────────────────────────────────────────────────── */}
      {/* 1. Global Platform Navigation                              */}
      {/* ────────────────────────────────────────────────────────── */}
      <nav className="w-full border-b border-slate-900 bg-slate-950/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 shadow-lg font-black">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-white leading-none block">
                EduPlatform
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-amber-500">
                Multi-Institution Network
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
            <a href="#schools-directory" className="hover:text-amber-400 transition-colors">
              School Directory
            </a>
            <a href="#templates-showcase" className="hover:text-amber-400 transition-colors">
              30+ Templates
            </a>
            <a href="#security-overview" className="hover:text-amber-400 transition-colors">
              Data Security
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/school-admin/login"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-bold transition-colors"
            >
              School Admin
            </Link>
            <Link
              href="/platform-admin/login"
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold shadow-md transition-all flex items-center gap-1.5"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Super Admin</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 2. Platform Hero Section                                   */}
      {/* ────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-16 pb-20 px-6 md:px-8 border-b border-slate-900 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Multi-Tenant Education Cloud Platform</span>
          </div>

          <h1 className="text-3xl md:text-6xl font-black tracking-tight text-white leading-tight">
            Independent Dedicated Websites for Every School
          </h1>

          <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Each educational institution operates its own dedicated website, 30+ distinct layout
            templates, strict data isolation, and live visual website editor.
          </p>

          {/* Search school box */}
          <div className="max-w-xl mx-auto pt-4">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search registered schools (e.g. MES HSS, Apex Academy)..."
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 3. Live School Directory Section                           */}
      {/* ────────────────────────────────────────────────────────── */}
      <section id="schools-directory" className="py-16 px-6 md:px-8 max-w-7xl mx-auto w-full flex-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-4 border-b border-slate-900">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-500 block mb-1">
              Live Institution Directory
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white">
              Dedicated School Websites ({filteredSchools.length})
            </h2>
            <p className="text-xs md:text-sm text-slate-400 mt-1">
              Each link opens that institution’s isolated, independent website with its unique design and content.
            </p>
          </div>
        </div>

        {filteredSchools.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
            <School className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-base font-bold text-white">No institutions match your search</h3>
            <p className="text-xs text-slate-400">Try searching with a different keyword or reset the search.</p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSchools.map((school) => {
              const dedicatedUrl = `/${school.slug}`;
              const primaryColor = school.primaryColor || "#0f172a";
              const accentColor = school.accentColor || "#d97706";

              return (
                <div
                  key={school.id}
                  className="group rounded-3xl bg-slate-900 border border-slate-800 hover:border-amber-500/60 transition-all duration-200 overflow-hidden shadow-lg flex flex-col justify-between"
                >
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold shadow-md overflow-hidden shrink-0"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {school.logoUrl ? (
                          <img
                            src={school.logoUrl}
                            alt={`${school.name} logo`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <GraduationCap className="w-6 h-6" style={{ color: accentColor }} />
                        )}
                      </div>

                      <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-slate-400">
                        /{school.slug}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-black text-lg text-white group-hover:text-amber-400 transition-colors">
                        {school.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {school.motto || "Dedicated to academic excellence and character development."}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-950 border-t border-slate-850 flex items-center justify-between gap-2">
                    <Link
                      href={dedicatedUrl}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs text-center flex items-center justify-center gap-1.5 shadow transition-colors"
                    >
                      <span>Visit School Website</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/school-admin/login"
                      className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-bold transition-colors"
                      title="Login to School Admin for this school"
                    >
                      Admin
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 4. 30+ Website Templates & Designs Showcase                */}
      {/* ────────────────────────────────────────────────────────── */}
      <section id="templates-showcase" className="py-16 px-6 md:px-8 border-t border-slate-900 bg-slate-900/40">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-500">
              30 Distinct Architectures
            </span>
            <h2 className="text-3xl font-black text-white">
              Every School Deserves Its Own Unique Design
            </h2>
            <p className="text-sm text-slate-400">
              Our templates are not mere color swaps. Each template delivers a completely different
              structural layout, hero architecture, typography rhythm, and card geometries.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {WEBSITE_TEMPLATES.slice(0, 12).map((tmpl) => (
              <div
                key={tmpl.id}
                className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 hover:border-slate-700 transition-colors"
              >
                <div
                  className="h-2 rounded-full w-full"
                  style={{ backgroundColor: tmpl.accentColor }}
                />
                <span className="text-[10px] font-bold uppercase text-slate-500 block truncate">
                  {tmpl.category}
                </span>
                <h4 className="font-bold text-xs text-white truncate">{tmpl.name}</h4>
                <p className="text-[10px] text-slate-400 line-clamp-1">{tmpl.layoutStyle.aestheticTag}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/school-admin/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 border border-amber-500/30 text-xs font-bold transition-colors"
            >
              <span>Explore all 30 templates in School Admin</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 5. Multi-Tenant Security & Isolation                       */}
      {/* ────────────────────────────────────────────────────────── */}
      <section id="security-overview" className="py-16 px-6 md:px-8 border-t border-slate-900">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base text-white">Strict Data Isolation</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every institution’s data, students, faculty, announcements, and photos are strictly
              segregated by unique school identifiers and row-level security.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base text-white">Dedicated School URLs</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Institutions operate at their own dedicated link (e.g. /mes-hss-mannarkkad) or their own
              custom domains, ensuring clean branding and identity.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Palette className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base text-white">WYSIWYG Live Editor</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              School admins edit their dedicated websites visually by clicking directly on headlines,
              images, numbers, and sections with real-time preview.
            </p>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 6. Platform Footer                                         */}
      {/* ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-900 py-8 px-6 md:px-8 text-xs text-slate-500 bg-slate-950">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} EduPlatform Multi-Institution Network. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/school-admin/login" className="hover:text-slate-300 transition-colors">
              School Admin Login
            </Link>
            <Link href="/platform-admin/login" className="hover:text-slate-300 transition-colors">
              Platform Super Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
