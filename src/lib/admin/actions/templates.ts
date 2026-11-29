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
 * Updates colors, typography, layout rhythm, and design metadata across the database.
 */
export async function applyWebsiteTemplate(templateId: string): Promise<ActionResult<WebsiteTemplate>> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) {
    return fail("No school is associated with this administrative account.");
  }

  const template = getTemplateById(templateId);
  if (!template) {
    return fail(`Unknown template ID: "${templateId}".`);
  }

  const customCssPayload = JSON.stringify({
    templateId: template.id,
    layoutStyle: template.layoutStyle,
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
          primary_color: template.primaryColor,
          secondary_color: template.secondaryColor,
          accent_color: template.accentColor,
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
          primary_color: template.primaryColor,
          secondary_color: template.secondaryColor,
          accent_color: template.accentColor,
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
        primary_color: template.primaryColor,
        accent_color: template.accentColor,
      })
      .eq("id", schoolId);

    // 3. Sync colors with school_settings table
    await supabase
      .from("school_settings")
      .update({
        primary_color: template.primaryColor,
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
 * Retrieve all 30 website templates along with metadata.
 */
export async function getAvailableTemplates(): Promise<WebsiteTemplate[]> {
  return WEBSITE_TEMPLATES;
}
