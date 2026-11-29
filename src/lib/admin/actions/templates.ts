"use server";

import { revalidatePath } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { revalidateContent } from "@/lib/admin/revalidate";
import { getTemplateById, WEBSITE_TEMPLATES, type WebsiteTemplate } from "@/lib/templates";

export interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

const fail = <T = any>(error: string): ActionResult<T> => ({ ok: false, error });

/**
 * Apply one of the 30+ website templates & designs to the current institution.
 * Updates colors, typography, layout rhythm, animation engine, and design metadata across the database.
 */
export async function applyWebsiteTemplate(
  templateId: string,
  customOptions?: {
    animationEngine?: string;
    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
  }
): Promise<ActionResult<WebsiteTemplate>> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) {
    return fail("No school is associated with this administrative account.");
  }

  const template = getTemplateById(templateId);
  if (!template) {
    return fail(`Unknown template ID: "${templateId}".`);
  }

  const animationEngine = customOptions?.animationEngine || template.animationEngine || "smooth-parallax";
  const primaryColor = customOptions?.primaryColor || template.primaryColor;
  const secondaryColor = customOptions?.secondaryColor || template.secondaryColor;
  const accentColor = customOptions?.accentColor || template.accentColor;

  const customCssPayload = JSON.stringify({
    templateId: template.id,
    layoutStyle: template.layoutStyle,
    animationEngine,
    appliedAt: new Date().toISOString(),
  });

  if (!isSupabaseConfigured) {
    revalidatePath("/admin/templates");
    revalidatePath("/admin/branding");
    revalidatePath("/admin/visual-editor");
    revalidatePath("/");
    revalidateContent("school_themes");
    return { ok: true, data: template };
  }

  try {
    const supabase = await createClient();

    // 1. Update or Insert school_themes with template styling safely
    const { data: existingTheme } = await supabase
      .from("school_themes")
      .select("id")
      .eq("school_id", schoolId)
      .maybeSingle();

    let themeError: any = null;
    if (existingTheme?.id) {
      const res = await supabase
        .from("school_themes")
        .update({
          primary_color: primaryColor,
          secondary_color: secondaryColor,
          accent_color: accentColor,
          font_family: template.fontFamily,
          custom_css: customCssPayload,
          updated_at: new Date().toISOString(),
        })
        .eq("school_id", schoolId);
      themeError = res.error;
    } else {
      const res = await supabase
        .from("school_themes")
        .insert({
          school_id: schoolId,
          primary_color: primaryColor,
          secondary_color: secondaryColor,
          accent_color: accentColor,
          font_family: template.fontFamily,
          custom_css: customCssPayload,
          updated_at: new Date().toISOString(),
        });
      themeError = res.error;
    }

    if (themeError) {
      console.error("[applyWebsiteTemplate] school_themes update error:", themeError);
      return fail(`Failed to update theme: ${themeError.message}`);
    }

    // 2. Sync colors with schools table
    await supabase
      .from("schools")
      .update({
        primary_color: primaryColor,
        accent_color: accentColor,
      })
      .eq("id", schoolId);

    // 3. Sync colors with school_settings table
    await supabase
      .from("school_settings")
      .update({
        primary_color: primaryColor,
      })
      .eq("school_id", schoolId);

    // 4. Revalidate all administrative and public routes
    revalidatePath("/admin/templates");
    revalidatePath("/admin/branding");
    revalidatePath("/admin/visual-editor");
    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/s/[schoolSlug]", "page");
    revalidateContent("school_themes");
    revalidateContent("school_settings");
    revalidateContent("schools");

    return { ok: true, data: template };
  } catch (err: any) {
    console.error("[applyWebsiteTemplate] unexpected error:", err);
    return fail(err?.message || "Failed to apply template.");
  }
}

/**
 * Switch or customize the active animation engine independently for this institution.
 */
export async function updateAnimationEngine(animationEngine: string): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) {
    return fail("No school is associated with this administrative account.");
  }

  if (!isSupabaseConfigured) {
    revalidatePath("/admin/templates");
    revalidatePath("/admin/visual-editor");
    revalidatePath("/");
    return { ok: true };
  }

  try {
    const supabase = await createClient();
    const { data: existingTheme } = await supabase
      .from("school_themes")
      .select("id, custom_css")
      .eq("school_id", schoolId)
      .maybeSingle();

    let customCssObj: any = {};
    if (existingTheme?.custom_css) {
      try {
        customCssObj = JSON.parse(existingTheme.custom_css);
      } catch {}
    }
    customCssObj.animationEngine = animationEngine;
    customCssObj.updatedAt = new Date().toISOString();

    if (existingTheme?.id) {
      await supabase
        .from("school_themes")
        .update({ custom_css: JSON.stringify(customCssObj) })
        .eq("school_id", schoolId);
    }

    revalidatePath("/admin/templates");
    revalidatePath("/admin/visual-editor");
    revalidatePath("/");
    revalidateContent("school_themes");
    return { ok: true };
  } catch (err: any) {
    return fail(err.message || "Failed to update animation engine.");
  }
}

/**
 * Retrieve all 30 website templates along with metadata.
 */
export async function getAvailableTemplates(): Promise<WebsiteTemplate[]> {
  return WEBSITE_TEMPLATES;
}
