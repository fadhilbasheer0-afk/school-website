"use server";

import { revalidatePath } from "next/cache";
import { createClient, createServiceRoleClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { revalidateContent } from "@/lib/admin/revalidate";
import { DEFAULT_HOMEPAGE_SECTIONS } from "@/lib/tenant";

export interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

const fail = (error: string): ActionResult => ({ ok: false, error });

function isUuid(val: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

/**
 * Toggles whether a homepage section is visible.
 * Accepts either a UUID or section_key (e.g. "hero", "stats").
 */
export async function toggleSectionEnabled(sectionIdOrKey: string, isEnabled: boolean): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  if (!isSupabaseConfigured) {
    revalidatePath("/admin/sections");
    revalidateContent("school_homepage_sections");
    return { ok: true };
  }

  const service = createServiceRoleClient();
  const supabase = service || (await createClient());

  if (isUuid(sectionIdOrKey)) {
    const { error } = await supabase
      .from("school_homepage_sections")
      .update({ is_enabled: isEnabled, updated_at: new Date().toISOString() })
      .eq("id", sectionIdOrKey);
    if (error) return fail(error.message);
  } else if (schoolId) {
    const { data, error } = await supabase
      .from("school_homepage_sections")
      .update({ is_enabled: isEnabled, updated_at: new Date().toISOString() })
      .eq("school_id", schoolId)
      .eq("section_key", sectionIdOrKey)
      .select("id");

    if (error) return fail(error.message);

    if (!data || data.length === 0) {
      const def = DEFAULT_HOMEPAGE_SECTIONS.find(
        (s) => s.sectionKey === sectionIdOrKey
      );
      await supabase.from("school_homepage_sections").upsert(
        {
          school_id: schoolId,
          section_key: def?.sectionKey || sectionIdOrKey,
          title: def?.title || sectionIdOrKey,
          subtitle: def?.subtitle || null,
          is_enabled: isEnabled,
          sort_order: def?.sortOrder ?? 1,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "school_id,section_key" }
      );
    }
  }

  revalidatePath("/admin/sections");
  revalidateContent("school_homepage_sections");
  return { ok: true };
}

/**
 * Updates title, subtitle, or settings for a homepage section.
 * Accepts either a UUID or section_key.
 */
export async function updateSectionDetails(
  sectionIdOrKey: string,
  title: string,
  subtitle?: string
): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  if (!isSupabaseConfigured) {
    revalidatePath("/admin/sections");
    revalidateContent("school_homepage_sections");
    return { ok: true };
  }

  const service = createServiceRoleClient();
  const supabase = service || (await createClient());

  const updatePayload = {
    title: title.trim(),
    subtitle: subtitle?.trim() || null,
    updated_at: new Date().toISOString(),
  };

  if (isUuid(sectionIdOrKey)) {
    const { error } = await supabase
      .from("school_homepage_sections")
      .update(updatePayload)
      .eq("id", sectionIdOrKey);
    if (error) return fail(error.message);
  } else if (schoolId) {
    const { data, error } = await supabase
      .from("school_homepage_sections")
      .update(updatePayload)
      .eq("school_id", schoolId)
      .eq("section_key", sectionIdOrKey)
      .select("id");

    if (error) return fail(error.message);

    if (!data || data.length === 0) {
      const def = DEFAULT_HOMEPAGE_SECTIONS.find(
        (s) => s.sectionKey === sectionIdOrKey
      );
      await supabase.from("school_homepage_sections").upsert(
        {
          school_id: schoolId,
          section_key: def?.sectionKey || sectionIdOrKey,
          title: title.trim(),
          subtitle: subtitle?.trim() || null,
          is_enabled: def?.isEnabled ?? true,
          sort_order: def?.sortOrder ?? 1,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "school_id,section_key" }
      );
    }
  }

  revalidatePath("/admin/sections");
  revalidateContent("school_homepage_sections");
  return { ok: true };
}

/**
 * Reorders homepage sections in batch.
 * Accepts an array of UUIDs or section_keys.
 */
export async function reorderSections(orderedSectionIds: string[]): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  if (!isSupabaseConfigured) {
    revalidatePath("/admin/sections");
    revalidateContent("school_homepage_sections");
    return { ok: true };
  }

  const service = createServiceRoleClient();
  const supabase = service || (await createClient());

  for (let i = 0; i < orderedSectionIds.length; i++) {
    const item = orderedSectionIds[i];
    if (isUuid(item)) {
      await supabase
        .from("school_homepage_sections")
        .update({ sort_order: i + 1, updated_at: new Date().toISOString() })
        .eq("id", item);
    } else if (schoolId) {
      const { data } = await supabase
        .from("school_homepage_sections")
        .update({ sort_order: i + 1, updated_at: new Date().toISOString() })
        .eq("school_id", schoolId)
        .eq("section_key", item)
        .select("id");

      if (!data || data.length === 0) {
        const def = DEFAULT_HOMEPAGE_SECTIONS.find(
          (s) => s.sectionKey === item
        );
        if (def) {
          await supabase.from("school_homepage_sections").upsert(
            {
              school_id: schoolId,
              section_key: def.sectionKey,
              title: def.title,
              subtitle: def.subtitle,
              is_enabled: def.isEnabled,
              sort_order: i + 1,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "school_id,section_key" }
          );
        }
      }
    }
  }

  revalidatePath("/admin/sections");
  revalidateContent("school_homepage_sections");
  return { ok: true };
}
