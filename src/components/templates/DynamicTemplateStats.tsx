"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import type { WebsiteTemplate } from "@/lib/templates";

interface StatItem {
  id?: string;
  number?: string;
  value?: string;
  label?: string;
}

interface DynamicTemplateStatsProps {
  template: WebsiteTemplate;
  stats: StatItem[];
  isEditMode?: boolean;
  onEditStat?: (stat: StatItem, index: number) => void;
  onDeleteStat?: (stat: StatItem, index: number) => void;
}

export const DynamicTemplateStats: React.FC<DynamicTemplateStatsProps> = ({
  template,
  stats,
  isEditMode = false,
  onEditStat,
  onDeleteStat,
}) => {
  const heroStyle = template.layoutStyle.heroStyle;
  const secondaryColor = template.secondaryColor;
  const accentColor = template.accentColor;

  // VARIANT 1: CYBER TELEMETRY DIALS (STEM & Innovation)
  if (heroStyle === "gradient-tech") {
    return (
      <section
        className="py-10 px-6 md:px-8 border-b border-white/10 text-white font-mono"
        style={{ backgroundColor: secondaryColor }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10 text-xs">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: accentColor }} />
              <span className="text-slate-400">INSTITUTIONAL METRICS</span>
            </span>
            <span style={{ color: accentColor }}>[LIVE TELEMETRY]</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {stats.map((s, i) => (
              <div
                key={s.id || i}
                onClick={isEditMode ? () => onEditStat?.(s, i) : undefined}
                style={{ "--anim-index": i } as React.CSSProperties}
                className={`anim-stat p-4 rounded-xl bg-slate-950/70 border border-white/10 text-center space-y-1 relative group ${
                  isEditMode ? "hover:border-amber-400 cursor-pointer" : ""
                }`}
              >
                {isEditMode && onDeleteStat && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteStat(s, i);
                    }}
                    className="absolute -top-2 -right-2 p-1 rounded-full bg-rose-500 text-white hover:bg-rose-600 opacity-0 group-hover:opacity-100 transition-opacity shadow z-10"
                    title="Delete metric"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
                <span
                  className="text-2xl md:text-3xl font-black block tracking-tight"
                  style={{ color: accentColor }}
                >
                  {s.number || s.value || "100%"}
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                  {s.label || "Academic Standard"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // VARIANT 2: FLOATING CHIPS (Full-Bleed Cinematic & Sports)
  if (heroStyle === "full-bleed-cinematic") {
    return (
      <section
        className="relative z-20 -mt-10 max-w-6xl mx-auto px-6 mb-12"
      >
        <div
          className="anim-card p-6 md:p-8 rounded-3xl bg-slate-950/90 backdrop-blur-xl border border-white/20 shadow-2xl"
          style={{ backgroundColor: `${secondaryColor}F0` }}
        >
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 text-center text-white">
            {stats.map((s, i) => (
              <div
                key={s.id || i}
                onClick={isEditMode ? () => onEditStat?.(s, i) : undefined}
                style={{ "--anim-index": i } as React.CSSProperties}
                className={`anim-stat flex flex-col items-center relative group ${
                  isEditMode ? "p-2 rounded-xl hover:bg-white/10 cursor-pointer" : ""
                }`}
              >
                {isEditMode && onDeleteStat && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteStat(s, i);
                    }}
                    className="absolute -top-2 -right-2 p-1 rounded-full bg-rose-500 text-white hover:bg-rose-600 opacity-0 group-hover:opacity-100 transition-opacity shadow z-10"
                    title="Delete metric"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
                <span className="text-3xl font-black tracking-tight" style={{ color: accentColor }}>
                  {s.number || s.value || "100%"}
                </span>
                <span className="text-[11px] uppercase font-bold text-slate-300 mt-1">
                  {s.label || "Metric"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // VARIANT 3 (DEFAULT): CLASSIC RIBBON (Oxford, Cambridge, Nordic, Swiss)
  return (
    <section
      id="stats"
      className="py-12 px-6 md:px-8 border-b border-white/10 text-white"
      style={{ backgroundColor: secondaryColor }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 md:gap-6 text-center">
          {stats.map((s, i) => (
            <div
              key={s.id || i}
              onClick={isEditMode ? () => onEditStat?.(s, i) : undefined}
              style={{ "--anim-index": i } as React.CSSProperties}
              className={`anim-stat flex flex-col items-center relative group ${
                isEditMode ? "p-2 rounded-2xl hover:bg-white/10 cursor-pointer" : ""
              }`}
            >
              {isEditMode && onDeleteStat && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteStat(s, i);
                  }}
                  className="absolute -top-2 -right-2 p-1 rounded-full bg-rose-500 text-white hover:bg-rose-600 opacity-0 group-hover:opacity-100 transition-opacity shadow z-10"
                  title="Delete metric"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
              <span
                className="text-3xl md:text-4xl font-black tracking-tight transition-transform group-hover:scale-105"
                style={{ color: accentColor }}
              >
                {s.number || s.value || "100%"}
              </span>
              <span className="text-xs uppercase font-extrabold tracking-widest text-slate-300 mt-1.5">
                {s.label || "Metric"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
