import React from "react";
import { requireAdmin } from "@/lib/supabase/auth";
import { resolveTenant, type SchoolTheme } from "@/lib/tenant";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { TemplateGallery } from "@/components/admin/templates/TemplateGallery";

export const metadata = {
  title: "Website Templates & Design Studio (30+)",
  description: "Select from 30 unique institutional website designs, customize palettes, and configure animation engines.",
};

export default async function AdminTemplatesPage() {
  const session = await requireAdmin();
  const schoolId = session.schoolId;

  let theme: SchoolTheme = {
    primaryColor: "#0f172a",
    secondaryColor: "#1e293b",
    accentColor: "#d97706",
    fontFamily: "sans",
    logoUrl: null,
    faviconUrl: null,
    bannerUrl: null,
    templateId: "classic-oxford",
    animationEngine: "smooth-parallax",
  };
  let schoolName = "Your Institution";
  let schoolSlug = "default";

  if (isSupabaseConfigured && schoolId) {
    try {
      const supabase = await createClient();
      const { data: sData } = await supabase
        .from("schools")
        .select("name, slug, primary_color, accent_color, logo_url, favicon_url")
        .eq("id", schoolId)
        .maybeSingle();

      if (sData) {
        schoolName = sData.name;
        schoolSlug = sData.slug || "default";
        if (sData.primary_color) theme.primaryColor = sData.primary_color;
        if (sData.accent_color) theme.accentColor = sData.accent_color;
        if (sData.logo_url) theme.logoUrl = sData.logo_url;
        if (sData.favicon_url) theme.faviconUrl = sData.favicon_url;
      }

      const { data: tData } = await supabase
        .from("school_themes")
        .select("*")
        .eq("school_id", schoolId)
        .maybeSingle();

      if (tData) {
        let templateId: string | undefined = undefined;
        let layoutStyle: any = undefined;
        let animationEngine: string | undefined = undefined;
        if (tData.custom_css) {
          try {
            const parsed = JSON.parse(tData.custom_css);
            if (parsed?.templateId) templateId = parsed.templateId;
            if (parsed?.layoutStyle) layoutStyle = parsed.layoutStyle;
            if (parsed?.animationEngine) animationEngine = parsed.animationEngine;
          } catch {}
        }

        theme = {
          primaryColor: tData.primary_color || theme.primaryColor,
          secondaryColor: tData.secondary_color || theme.secondaryColor,
          accentColor: tData.accent_color || theme.accentColor,
          fontFamily: tData.font_family || "sans",
          logoUrl: tData.logo_url || theme.logoUrl,
          faviconUrl: tData.favicon_url || theme.faviconUrl,
          bannerUrl: tData.banner_url || null,
          customCss: tData.custom_css || null,
          templateId: templateId || "classic-oxford",
          layoutStyle,
          animationEngine: animationEngine || "smooth-parallax",
        };
      }
    } catch {
      // Fallback
    }
  } else {
    const tenant = await resolveTenant();
    theme = tenant.theme;
    schoolName = tenant.name;
    schoolSlug = tenant.slug;
  }

  return (
    <TemplateGallery
      currentTheme={theme}
      schoolName={schoolName}
      schoolSlug={schoolSlug}
    />
  );
}
