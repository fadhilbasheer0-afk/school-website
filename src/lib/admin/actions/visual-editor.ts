"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createClient, createServiceRoleClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { revalidateContent } from "@/lib/admin/revalidate";
import { CACHE_TAGS } from "@/lib/cache";
import { str, num, bool } from "./shared";

export interface ActionResult<T = any> {
  ok: boolean;
  error?: string;
  data?: T;
}

const fail = (error: string): ActionResult => ({ ok: false, error });

async function getAdminDb() {
  const service = createServiceRoleClient();
  if (service) return service;
  return await createClient();
}

/**
 * Publishes all visual editor changes and flushes public cache tags across all pages.
 */
export async function publishVisualEditor(schoolId?: string): Promise<ActionResult> {
  const session = await requireAdmin();
  const targetSchoolId = schoolId || session.schoolId;

  for (const tag of Object.values(CACHE_TAGS)) {
    try {
      updateTag(tag);
      if (targetSchoolId) {
        updateTag(`tenant:${targetSchoolId}:${tag}`);
      }
    } catch {}
  }

  try {
    revalidatePath("/", "layout");
    revalidatePath("/s/[schoolSlug]", "layout");
    revalidatePath("/admin/visual-editor", "page");
  } catch {}

  return { ok: true };
}

/**
 * Saves a statistic (number + label) inline directly from the visual editor.
 */
export async function saveInlineStat(input: {
  id?: string;
  label: string;
  value: string;
  sort_order?: number;
}): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  const label = str(input.label);
  const value = str(input.value);
  if (!label || !value) return fail("Label and numeric value are required.");

  if (!isSupabaseConfigured) {
    revalidatePath("/");
    revalidatePath("/admin");
    revalidateContent("home_statistics");
    return { ok: true, data: { id: input.id || `stat-${Date.now()}` } };
  }

  const supabase = await getAdminDb();

  if (input.id && !input.id.startsWith("static-") && !input.id.startsWith("temp-")) {
    const { error } = await supabase
      .from("home_statistics")
      .update({
        label,
        value,
        sort_order: num(input.sort_order, 0),
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);
    if (error) return fail(error.message);
    revalidateContent("home_statistics");
    return { ok: true, data: { id: input.id } };
  } else {
    const { data, error } = await supabase
      .from("home_statistics")
      .insert({
        school_id: schoolId,
        label,
        value,
        sort_order: num(input.sort_order, 0),
        is_active: true,
      })
      .select("id")
      .single();
    if (error) return fail(error.message);
    revalidateContent("home_statistics");
    return { ok: true, data: { id: data.id } };
  }
}

/**
 * Deletes a statistic row.
 */
export async function deleteInlineStat(id: string): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!isSupabaseConfigured || id.startsWith("static-") || id.startsWith("temp-")) {
    revalidateContent("home_statistics");
    return { ok: true };
  }
  const supabase = await getAdminDb();
  let q = supabase.from("home_statistics").delete().eq("id", id);
  if (schoolId && !session.isPlatformAdmin) q = q.eq("school_id", schoolId);
  await q;
  revalidateContent("home_statistics");
  return { ok: true };
}

/**
 * Saves a hero banner slide inline.
 */
export async function saveInlineHero(input: {
  id?: string;
  title: string;
  subtitle?: string;
  image_url?: string;
  cta_label?: string;
  cta_url?: string;
}): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  const title = str(input.title);
  if (!title) return fail("Hero slide title is required.");

  if (!isSupabaseConfigured) {
    revalidateContent("home_hero_slides");
    return { ok: true, data: { id: input.id || `hero-${Date.now()}` } };
  }

  const supabase = await getAdminDb();

  if (input.id && !input.id.startsWith("static-") && !input.id.startsWith("temp-")) {
    const { error } = await supabase
      .from("home_hero_slides")
      .update({
        title,
        subtitle: str(input.subtitle),
        image_url: str(input.image_url),
        cta_label: str(input.cta_label),
        cta_url: str(input.cta_url),
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);
    if (error) return fail(error.message);
    revalidateContent("home_hero_slides");
    return { ok: true, data: { id: input.id } };
  } else {
    const { data, error } = await supabase
      .from("home_hero_slides")
      .insert({
        school_id: schoolId,
        title,
        subtitle: str(input.subtitle),
        image_url: str(input.image_url),
        cta_label: str(input.cta_label) || "Apply Now",
        cta_url: str(input.cta_url) || "/admissions",
        sort_order: 1,
        is_active: true,
      })
      .select("id")
      .single();
    if (error) return fail(error.message);
    revalidateContent("home_hero_slides");
    return { ok: true, data: { id: data.id } };
  }
}

/**
 * Saves content block (welcome message, principal message, etc.).
 */
export async function saveInlineContent(input: {
  section_key: string;
  title: string;
  subtitle?: string;
  body?: string;
  image_url?: string;
  cta_label?: string;
  cta_url?: string;
}): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  if (!isSupabaseConfigured) {
    revalidateContent("home_content");
    return { ok: true };
  }

  const supabase = await getAdminDb();
  const payload = {
    school_id: schoolId,
    section_key: input.section_key,
    title: str(input.title),
    subtitle: str(input.subtitle),
    body: str(input.body),
    image_url: str(input.image_url),
    cta_label: str(input.cta_label),
    cta_url: str(input.cta_url),
    is_active: true,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("home_content")
    .upsert(payload, { onConflict: "school_id,section_key" });

  if (error) return fail(error.message);
  revalidateContent("home_content");
  return { ok: true };
}

/**
 * Updates a section's settings or adds a brand new section to the page.
 */
export async function saveInlineSection(input: {
  section_key: string;
  title: string;
  subtitle?: string;
  is_enabled?: boolean;
  sort_order?: number;
}): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  if (!isSupabaseConfigured) {
    revalidateContent("school_homepage_sections");
    return { ok: true };
  }

  const supabase = await getAdminDb();
  const { error } = await supabase.from("school_homepage_sections").upsert(
    {
      school_id: schoolId,
      section_key: input.section_key,
      title: str(input.title),
      subtitle: str(input.subtitle),
      is_enabled: input.is_enabled ?? true,
      sort_order: num(input.sort_order, 10),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "school_id,section_key" }
  );

  if (error) return fail(error.message);
  revalidateContent("school_homepage_sections");
  return { ok: true };
}

/**
 * Removes or hides a section from the homepage.
 */
export async function deleteInlineSection(sectionKey: string): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  if (!isSupabaseConfigured) {
    revalidateContent("school_homepage_sections");
    return { ok: true };
  }

  const supabase = await getAdminDb();
  // We set is_enabled = false so it's removed from the page view
  const { error } = await supabase
    .from("school_homepage_sections")
    .update({ is_enabled: false, updated_at: new Date().toISOString() })
    .eq("school_id", schoolId)
    .eq("section_key", sectionKey);

  if (error) return fail(error.message);
  revalidateContent("school_homepage_sections");
  return { ok: true };
}

/**
 * Saves an announcement / news card inline.
 */
export async function saveInlineAnnouncement(input: {
  id?: string;
  title: string;
  category?: string;
  summary: string;
  image_url?: string;
}): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  const title = str(input.title);
  if (!title) return fail("Title is required.");

  if (!isSupabaseConfigured) {
    revalidateContent("announcements");
    return { ok: true, data: { id: input.id || `ann-${Date.now()}` } };
  }

  const supabase = await getAdminDb();
  if (input.id && !input.id.startsWith("static-") && !input.id.startsWith("ann-")) {
    const { error } = await supabase
      .from("announcements")
      .update({
        title,
        category: str(input.category) || "Academic",
        summary: str(input.summary),
        image_url: str(input.image_url),
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);
    if (error) return fail(error.message);
    revalidateContent("announcements");
    return { ok: true, data: { id: input.id } };
  } else {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `news-${Date.now()}`;
    const { data, error } = await supabase
      .from("announcements")
      .insert({
        school_id: schoolId,
        title,
        slug: `${slug}-${Math.floor(Math.random() * 1000)}`,
        category: str(input.category) || "Academic",
        summary: str(input.summary),
        content: str(input.summary),
        image_url: str(input.image_url),
        is_published: true,
      })
      .select("id")
      .single();
    if (error) return fail(error.message);
    revalidateContent("announcements");
    return { ok: true, data: { id: data.id } };
  }
}

/**
 * Deletes an announcement.
 */
export async function deleteInlineAnnouncement(id: string): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!isSupabaseConfigured || id.startsWith("static-") || id.startsWith("ann-")) {
    revalidateContent("announcements");
    return { ok: true };
  }
  const supabase = await getAdminDb();
  let q = supabase.from("announcements").delete().eq("id", id);
  if (schoolId && !session.isPlatformAdmin) q = q.eq("school_id", schoolId);
  await q;
  revalidateContent("announcements");
  return { ok: true };
}

/**
 * Saves an event inline.
 */
export async function saveInlineEvent(input: {
  id?: string;
  title: string;
  date?: string;
  time?: string;
  venue?: string;
  category?: string;
}): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  const title = str(input.title);
  if (!title) return fail("Title is required.");

  if (!isSupabaseConfigured) {
    revalidateContent("events");
    return { ok: true, data: { id: input.id || `ev-${Date.now()}` } };
  }

  const supabase = await getAdminDb();
  if (input.id && !input.id.startsWith("static-") && !input.id.startsWith("ev-")) {
    const { error } = await supabase
      .from("events")
      .update({
        title,
        venue: str(input.venue) || "Campus",
        category: str(input.category) || "Academic",
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);
    if (error) return fail(error.message);
    revalidateContent("events");
    return { ok: true, data: { id: input.id } };
  } else {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `event-${Date.now()}`;
    const today = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase
      .from("events")
      .insert({
        school_id: schoolId,
        title,
        slug: `${slug}-${Math.floor(Math.random() * 1000)}`,
        venue: str(input.venue) || "Campus Auditorium",
        category: str(input.category) || "Academic",
        start_date: input.date || today,
        start_time: input.time || "09:00",
        is_published: true,
      })
      .select("id")
      .single();
    if (error) return fail(error.message);
    revalidateContent("events");
    return { ok: true, data: { id: data.id } };
  }
}

/**
 * Deletes an event.
 */
export async function deleteInlineEvent(id: string): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!isSupabaseConfigured || id.startsWith("static-") || id.startsWith("ev-")) {
    revalidateContent("events");
    return { ok: true };
  }
  const supabase = await getAdminDb();
  let q = supabase.from("events").delete().eq("id", id);
  if (schoolId && !session.isPlatformAdmin) q = q.eq("school_id", schoolId);
  await q;
  revalidateContent("events");
  return { ok: true };
}

/**
 * Saves an achievement inline.
 */
export async function saveInlineAchievement(input: {
  id?: string;
  title: string;
  description: string;
  category?: string;
}): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  const title = str(input.title);
  if (!title) return fail("Title is required.");

  if (!isSupabaseConfigured) {
    revalidateContent("achievements");
    return { ok: true, data: { id: input.id || `ach-${Date.now()}` } };
  }

  const supabase = await getAdminDb();
  if (input.id && !input.id.startsWith("static-") && !input.id.startsWith("ach-")) {
    const { error } = await supabase
      .from("achievements")
      .update({
        title,
        description: str(input.description),
        category: str(input.category) || "Academic",
      })
      .eq("id", input.id);
    if (error) return fail(error.message);
    revalidateContent("achievements");
    return { ok: true, data: { id: input.id } };
  } else {
    const { data, error } = await supabase
      .from("achievements")
      .insert({
        school_id: schoolId,
        title,
        description: str(input.description),
        category: str(input.category) || "Academic",
        sort_order: 1,
      })
      .select("id")
      .single();
    if (error) return fail(error.message);
    revalidateContent("achievements");
    return { ok: true, data: { id: data.id } };
  }
}

/**
 * Deletes an achievement.
 */
export async function deleteInlineAchievement(id: string): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!isSupabaseConfigured || id.startsWith("static-") || id.startsWith("ach-")) {
    revalidateContent("achievements");
    return { ok: true };
  }
  const supabase = await getAdminDb();
  let q = supabase.from("achievements").delete().eq("id", id);
  if (schoolId && !session.isPlatformAdmin) q = q.eq("school_id", schoolId);
  await q;
  revalidateContent("achievements");
  return { ok: true };
}

/**
 * Saves a campus facility inline.
 */
export async function saveInlineFacility(input: {
  id?: string;
  title: string;
  description: string;
  image_url?: string;
}): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  const title = str(input.title);
  if (!title) return fail("Facility title is required.");

  if (!isSupabaseConfigured) {
    revalidateContent("facilities");
    return { ok: true, data: { id: input.id || `fac-${Date.now()}` } };
  }

  const supabase = await getAdminDb();
  if (input.id && !input.id.startsWith("static-") && !input.id.startsWith("fac-")) {
    const { error } = await supabase
      .from("facilities")
      .update({
        name: title,
        description: str(input.description),
        image_url: str(input.image_url),
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);
    if (error) return fail(error.message);
    revalidateContent("facilities");
    return { ok: true, data: { id: input.id } };
  } else {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `fac-${Date.now()}`;
    const { data, error } = await supabase
      .from("facilities")
      .insert({
        school_id: schoolId,
        name: title,
        slug: `${slug}-${Math.floor(Math.random() * 1000)}`,
        description: str(input.description),
        image_url: str(input.image_url),
        is_active: true,
      })
      .select("id")
      .single();
    if (error) return fail(error.message);
    revalidateContent("facilities");
    return { ok: true, data: { id: data.id } };
  }
}

/**
 * Deletes a facility.
 */
export async function deleteInlineFacility(id: string): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!isSupabaseConfigured || id.startsWith("static-") || id.startsWith("fac-")) {
    revalidateContent("facilities");
    return { ok: true };
  }
  const supabase = await getAdminDb();
  let q = supabase.from("facilities").delete().eq("id", id);
  if (schoolId && !session.isPlatformAdmin) q = q.eq("school_id", schoolId);
  await q;
  revalidateContent("facilities");
  return { ok: true };
}

/**
 * Updates basic school branding info directly from the visual editor.
 */
export async function saveInlineSchoolInfo(input: {
  name?: string;
  motto?: string;
  phone?: string;
  email?: string;
  address?: string;
}): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  if (!isSupabaseConfigured) {
    revalidateContent("schools");
    return { ok: true };
  }

  const supabase = await getAdminDb();
  const updatePayload: Record<string, any> = { updated_at: new Date().toISOString() };
  if (input.name) updatePayload.name = str(input.name);
  if (input.motto) updatePayload.motto = str(input.motto);
  if (input.phone) updatePayload.phone = str(input.phone);
  if (input.email) updatePayload.email = str(input.email);
  if (input.address) updatePayload.address = str(input.address);

  const { error } = await supabase.from("schools").update(updatePayload).eq("id", schoolId);
  if (error) return fail(error.message);
  revalidateContent("schools");
  return { ok: true };
}

/**
 * Saves a faculty teacher inline from the visual editor.
 */
export async function saveInlineTeacher(input: {
  id?: string;
  name: string;
  role?: string;
  qualifications?: string;
  bio?: string;
  image_url?: string;
}): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  const name = str(input.name);
  if (!name) return fail("Teacher name is required.");

  if (!isSupabaseConfigured) {
    revalidateContent("teachers");
    return { ok: true, data: { id: input.id || `tea-${Date.now()}` } };
  }

  const supabase = await getAdminDb();
  if (input.id && !input.id.startsWith("static-") && !input.id.startsWith("tea-")) {
    const { error } = await supabase
      .from("teachers")
      .update({
        name,
        title: str(input.role) || "Faculty Member",
        qualifications: str(input.qualifications),
        bio: str(input.bio),
        image_url: str(input.image_url),
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);
    if (error) return fail(error.message);
    revalidateContent("teachers");
    return { ok: true, data: { id: input.id } };
  } else {
    const { data, error } = await supabase
      .from("teachers")
      .insert({
        school_id: schoolId,
        name,
        title: str(input.role) || "Faculty Member",
        qualifications: str(input.qualifications),
        bio: str(input.bio),
        image_url: str(input.image_url),
        is_active: true,
        sort_order: 1,
      })
      .select("id")
      .single();
    if (error) return fail(error.message);
    revalidateContent("teachers");
    return { ok: true, data: { id: data.id } };
  }
}

/**
 * Deletes a faculty teacher.
 */
export async function deleteInlineTeacher(id: string): Promise<ActionResult> {
  const session = await requireAdmin();
  if (!isSupabaseConfigured || id.startsWith("static-") || id.startsWith("tea-")) {
    revalidateContent("teachers");
    return { ok: true };
  }
  const supabase = await getAdminDb();
  await supabase.from("teachers").delete().eq("id", id);
  revalidateContent("teachers");
  return { ok: true };
}

/**
 * Saves a photo in the gallery inline.
 */
export async function saveInlineGalleryPhoto(input: {
  id?: string;
  title: string;
  image_url: string;
  category?: string;
}): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  const title = str(input.title) || "Campus photograph";
  const imageUrl = str(input.image_url);
  if (!imageUrl) return fail("Image URL is required.");

  if (!isSupabaseConfigured) {
    revalidateContent("gallery_photos");
    return { ok: true, data: { id: input.id || `pho-${Date.now()}` } };
  }

  const supabase = await getAdminDb();
  if (input.id && !input.id.startsWith("static-") && !input.id.startsWith("pho-")) {
    const { error } = await supabase
      .from("gallery_photos")
      .update({
        title,
        alt_text: title,
        image_url: imageUrl,
        storage_path: imageUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);
    if (error) return fail(error.message);
    revalidateContent("gallery_photos");
    return { ok: true, data: { id: input.id } };
  } else {
    const { data, error } = await supabase
      .from("gallery_photos")
      .insert({
        school_id: schoolId,
        title,
        alt_text: title,
        image_url: imageUrl,
        storage_path: imageUrl,
        is_active: true,
        sort_order: 1,
      })
      .select("id")
      .single();
    if (error) return fail(error.message);
    revalidateContent("gallery_photos");
    return { ok: true, data: { id: data.id } };
  }
}

/**
 * Deletes a gallery photo.
 */
export async function deleteInlineGalleryPhoto(id: string): Promise<ActionResult> {
  const session = await requireAdmin();
  if (!isSupabaseConfigured || id.startsWith("static-") || id.startsWith("pho-")) {
    revalidateContent("gallery_photos");
    return { ok: true };
  }
  const supabase = await getAdminDb();
  await supabase.from("gallery_photos").delete().eq("id", id);
  revalidateContent("gallery_photos");
  return { ok: true };
}

/**
 * Saves a page's hero title and description (e.g. for About, Academics, Faculty, etc.).
 */
export async function saveInlinePageHero(input: {
  page_key: string;
  hero_title: string;
  hero_description?: string;
}): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  if (!isSupabaseConfigured) {
    revalidateContent("school_pages");
    return { ok: true };
  }

  const supabase = await getAdminDb();
  const { error } = await supabase
    .from("school_pages")
    .update({
      hero_title: str(input.hero_title),
      hero_description: str(input.hero_description),
      updated_at: new Date().toISOString(),
    })
    .eq("school_id", schoolId)
    .eq("page_key", input.page_key);

  if (error) return fail(error.message);
  revalidateContent("school_pages");
  return { ok: true };
}

/**
 * Uploads a picture directly from user computer to Supabase Storage (school-assets bucket).
 */
export async function uploadVisualEditorImage(formData: FormData): Promise<ActionResult<{ url: string }>> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  const file = formData.get("file") as File | null;
  if (!file) return fail("No file selected.");

  if (file.size > 15 * 1024 * 1024) {
    return fail("Photo exceeds maximum 15MB file size.");
  }

  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const cleanName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `${schoolId || "shared"}/visual-editor/${cleanName}`;

  if (!isSupabaseConfigured) {
    return {
      ok: true,
      data: { url: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1600&auto=format&fit=crop&q=80" },
    };
  }

  const supabase = await getAdminDb();
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const { error: uploadErr } = await supabase.storage
    .from("school-assets")
    .upload(filePath, buffer, {
      contentType: file.type || "image/jpeg",
      upsert: true,
    });

  if (uploadErr) return fail(uploadErr.message);

  const { data: publicData } = supabase.storage
    .from("school-assets")
    .getPublicUrl(filePath);

  return { ok: true, data: { url: publicData.publicUrl } };
}

/**
 * Restores a deleted or hidden element, page, or section.
 */
export async function restoreDeletedItem(input: {
  type: "page" | "section" | "stat" | "announcement" | "teacher" | "facility" | "gallery";
  idOrKey: string;
}): Promise<ActionResult> {
  const session = await requireAdmin();
  const schoolId = session.schoolId;
  if (!schoolId && !session.isPlatformAdmin) return fail("No school attached to this account.");

  if (!isSupabaseConfigured) return { ok: true };
  const supabase = await getAdminDb();

  if (input.type === "page") {
    await supabase
      .from("school_pages")
      .update({ is_enabled: true, is_in_nav: true, updated_at: new Date().toISOString() })
      .eq("school_id", schoolId)
      .eq("page_key", input.idOrKey);
    revalidateContent("school_pages");
  } else if (input.type === "section") {
    await supabase
      .from("school_homepage_sections")
      .update({ is_enabled: true, updated_at: new Date().toISOString() })
      .eq("school_id", schoolId)
      .eq("section_key", input.idOrKey);
    revalidateContent("school_homepage_sections");
  }

  return { ok: true };
}
