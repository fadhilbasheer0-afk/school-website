"use server";

import { revalidatePath } from "next/cache";
import { createClient, createServiceRoleClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { requirePlatformAdmin } from "@/lib/supabase/auth";
import { MOCK_TENANTS } from "@/lib/tenant";

export interface ActionResult<T = any> {
  ok: boolean;
  error?: string;
  data?: T;
}

const fail = (error: string): ActionResult => ({ ok: false, error });

async function logAudit(
  actorId: string | null,
  actorEmail: string | null,
  action: string,
  targetType: string,
  targetId: string | null,
  schoolId: string | null = null,
  details: Record<string, unknown> = {}
) {
  if (!isSupabaseConfigured) return;
  try {
    const supabase = await createClient();
    await supabase.from("audit_logs").insert({
      actor_id: actorId,
      actor_email: actorEmail,
      action,
      target_type: targetType,
      target_id: targetId,
      school_id: schoolId,
      details,
    });
  } catch (err) {
    console.error("[audit_log] failed:", err);
  }
}

/**
 * Creates a brand new institution with default theme, pages, sections, and subscription.
 */
export async function createSchool(formData: FormData): Promise<ActionResult<{ id: string }>> {
  const session = await requirePlatformAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const motto = String(formData.get("motto") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const subscriptionTier = (String(formData.get("subscriptionTier") ?? "free").trim().toLowerCase()) as
    | "free"
    | "starter"
    | "pro"
    | "enterprise";
  const initialAdminEmail = String(formData.get("initialAdminEmail") ?? "").trim();
  const initialAdminPassword = String(formData.get("initialAdminPassword") ?? "").trim();
  const primaryColor = String(formData.get("primaryColor") ?? "").trim() || "#0f172a";
  const accentColor = String(formData.get("accentColor") ?? "").trim() || "#d97706";

  if (!name || !slug) return fail("Institution name and URL slug are required.");
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return fail("Slug must contain only lowercase letters, numbers, and hyphens.");
  }

  if (!isSupabaseConfigured) {
    // Development mock
    const id = `mock-${slug}-${Date.now()}`;
    MOCK_TENANTS[slug] = {
      id,
      slug,
      name,
      motto: motto || null,
      establishedYear: new Date().getFullYear(),
      address: address || null,
      phone: phone || null,
      email: email || null,
      website: null,
      isActive: true,
      subscriptionTier,
      theme: {
        primaryColor,
        secondaryColor: "#1e293b",
        accentColor,
        fontFamily: "sans",
        logoUrl: null,
        faviconUrl: null,
        bannerUrl: null,
      },
    };
    revalidatePath("/platform-admin");
    return { ok: true, data: { id } };
  }

  const serviceClient = createServiceRoleClient();
  const supabase = serviceClient || (await createClient());

  // Check slug uniqueness
  const { data: existing } = await supabase
    .from("schools")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (existing) {
    return fail(`The slug '${slug}' is already in use by another institution.`);
  }

  // Insert school
  const { data: newSchool, error: schoolErr } = await supabase
    .from("schools")
    .insert({
      name,
      slug,
      motto: motto || null,
      email: email || null,
      phone: phone || null,
      address: address || null,
      subscription_tier: subscriptionTier,
      primary_color: primaryColor,
      accent_color: accentColor,
      is_active: true,
      is_default: false,
    })
    .select("id")
    .single();

  if (schoolErr || !newSchool) {
    return fail(schoolErr?.message || "Failed to create institution record.");
  }

  const schoolId = newSchool.id;

  // Initialize theme
  await supabase.from("school_themes").insert({
    school_id: schoolId,
    primary_color: primaryColor,
    secondary_color: "#1e293b",
    accent_color: accentColor,
    font_family: "sans",
  });

  // Initialize subscription
  await supabase.from("school_subscriptions").insert({
    school_id: schoolId,
    plan: subscriptionTier,
    status: "active",
    billing_cycle: "monthly",
  });

  // Initialize default pages
  const defaultPages = [
    { page_key: "about", title: "About Us", nav_label: "About Us", slug: "about", sort_order: 1 },
    { page_key: "academics", title: "Academics", nav_label: "Academics", slug: "academics", sort_order: 2 },
    { page_key: "faculty", title: "Faculty & Staff", nav_label: "Faculty", slug: "faculty", sort_order: 3 },
    { page_key: "facilities", title: "Campus Facilities", nav_label: "Facilities", slug: "facilities", sort_order: 4 },
    { page_key: "activities", title: "Activities & Achievements", nav_label: "Activities", slug: "activities", sort_order: 5 },
    { page_key: "gallery", title: "Campus Gallery", nav_label: "Gallery", slug: "gallery", sort_order: 6 },
    { page_key: "events", title: "Events Calendar", nav_label: "Events", slug: "events", sort_order: 7 },
    { page_key: "admissions", title: "Admissions", nav_label: "Admissions", slug: "admissions", sort_order: 8 },
    { page_key: "news", title: "News & Notices", nav_label: "News", slug: "news", sort_order: 9 },
    { page_key: "contact", title: "Contact Us", nav_label: "Contact", slug: "contact", sort_order: 10 },
  ];

  await supabase.from("school_pages").insert(
    defaultPages.map((p) => ({
      school_id: schoolId,
      ...p,
      is_enabled: true,
      is_in_nav: true,
    }))
  );

  // Initialize default homepage sections
  const defaultSections = [
    { section_key: "hero", title: "Hero Banner", subtitle: "Campus hero banner and admissions prompt", sort_order: 1 },
    { section_key: "stats", title: "Statistics", subtitle: "Key numeric milestones and figures", sort_order: 2 },
    { section_key: "about_preview", title: "About Preview", subtitle: "Mission overview and welcome letter", sort_order: 3 },
    { section_key: "academics_preview", title: "Academics Preview", subtitle: "Curriculum pathways overview", sort_order: 4 },
    { section_key: "news_preview", title: "News & Notices", subtitle: "Recent campus bulletins", sort_order: 5 },
    { section_key: "events_preview", title: "Upcoming Events", subtitle: "Assembly and event calendar preview", sort_order: 6 },
    { section_key: "achievements_preview", title: "Achievements", subtitle: "Trophies and Olympiad medals", sort_order: 7 },
    { section_key: "facilities_preview", title: "Campus Facilities", subtitle: "Robotics hub, olympic pool, labs", sort_order: 8 },
    { section_key: "gallery_preview", title: "Gallery", subtitle: "Student life snapshots", sort_order: 9 },
    { section_key: "admissions_cta", title: "Admissions CTA", subtitle: "Inquiry and prospectus card", sort_order: 10 },
  ];

  await supabase.from("school_homepage_sections").insert(
    defaultSections.map((s) => ({
      school_id: schoolId,
      ...s,
      is_enabled: true,
    }))
  );

  // Initialize school settings
  await supabase.from("school_settings").insert({
    school_id: schoolId,
    school_name: name,
    tagline: motto || null,
    contact_email: email || null,
    contact_phone: phone || null,
    contact_address: address || null,
    office_hours: [
      { label: "Monday – Friday", value: "08:00 AM – 04:00 PM" },
      { label: "Saturday", value: "09:00 AM – 01:00 PM" },
      { label: "Sunday", value: "Closed" },
    ],
    social_links: {},
  });

  // Seed default home content
  await supabase.from("home_content").insert({
    school_id: schoolId,
    principal_welcome: `Welcome to ${name}. We are dedicated to providing modern academic pathways, state-of-the-art facilities, and character development for every learner.`,
  });

  // If initial admin email provided, record invite
  if (initialAdminEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(initialAdminEmail)) {
    await supabase.from("school_invitations").insert({
      email: initialAdminEmail.toLowerCase(),
      school_id: schoolId,
      role: "admin",
      is_platform_admin: false,
      invited_by: session.userId,
    });

    // If initial admin password is also provided, provision the auth user and profile
    if (initialAdminPassword) {
      if (!serviceClient) {
        console.error("[createSchool] Service role client unavailable; skipping initial admin auth user creation.");
      } else {
        try {
          const { data: createdUserData, error: authErr } =
            await serviceClient.auth.admin.createUser({
              email: initialAdminEmail,
              password: initialAdminPassword,
              email_confirm: true,
              user_metadata: {
                role: "school_admin",
                school_id: schoolId,
                school_name: name,
              },
            });

          if (authErr || !createdUserData?.user) {
            console.error(
              "[createSchool] Failed to create initial admin auth user:",
              authErr?.message || "No user returned"
            );
          } else {
            const authUser = createdUserData.user;
            const { error: profileErr } = await serviceClient.from("profiles").upsert({
              id: authUser.id,
              email: initialAdminEmail,
              full_name: `${name} Admin`,
              role: "school_admin",
              school_id: schoolId,
              is_active: true,
            });

            if (profileErr) {
              console.error(
                "[createSchool] Failed to create initial admin profile:",
                profileErr.message
              );
            }
          }
        } catch (err) {
          console.error("[createSchool] Unexpected error creating initial admin user:", err);
        }
      }
    }
  }

  await logAudit(
    session.userId,
    session.email,
    "school.created",
    "school",
    schoolId,
    schoolId,
    { name, slug, subscriptionTier }
  );

  revalidatePath("/platform-admin");
  return { ok: true, data: { id: schoolId } };
}

/**
 * Updates an institution's profile and active status.
 */
export async function updateSchool(
  schoolId: string,
  formData: FormData
): Promise<ActionResult> {
  const session = await requirePlatformAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const motto = String(formData.get("motto") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const customDomain = String(formData.get("customDomain") ?? "").trim().toLowerCase();
  const subscriptionTier = String(formData.get("subscriptionTier") ?? "free").trim().toLowerCase();
  const primaryColor = String(formData.get("primaryColor") ?? "").trim();
  const accentColor = String(formData.get("accentColor") ?? "").trim();
  const isActive = formData.get("isActive") === "true";

  if (!name || !slug) return fail("Institution name and URL slug are required.");

  if (!isSupabaseConfigured) {
    if (MOCK_TENANTS[slug]) {
      MOCK_TENANTS[slug] = {
        ...MOCK_TENANTS[slug],
        name,
        slug,
        motto: motto || null,
        email: email || null,
        phone: phone || null,
        address: address || null,
        isActive,
        subscriptionTier: subscriptionTier as any,
      };
    }
    revalidatePath("/platform-admin");
    return { ok: true };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("schools")
    .update({
      name,
      slug,
      motto: motto || null,
      email: email || null,
      phone: phone || null,
      address: address || null,
      custom_domain: customDomain || null,
      subscription_tier: subscriptionTier,
      primary_color: primaryColor || undefined,
      accent_color: accentColor || undefined,
      is_active: isActive,
      updated_at: new Date().toISOString(),
    })
    .eq("id", schoolId);

  if (error) return fail(error.message);

  if (primaryColor || accentColor) {
    await supabase
      .from("school_themes")
      .upsert({
        school_id: schoolId,
        primary_color: primaryColor || "#0f172a",
        accent_color: accentColor || "#d97706",
      });
  }

  await logAudit(
    session.userId,
    session.email,
    "school.updated",
    "school",
    schoolId,
    schoolId,
    { name, slug, isActive }
  );

  revalidatePath("/platform-admin");
  return { ok: true };
}

/**
 * Toggles an institution's active/suspended status.
 */
export async function toggleSchoolActive(
  schoolId: string,
  currentStatus: boolean
): Promise<ActionResult> {
  const session = await requirePlatformAdmin();

  if (!isSupabaseConfigured) {
    revalidatePath("/platform-admin");
    return { ok: true };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("schools")
    .update({ is_active: !currentStatus, updated_at: new Date().toISOString() })
    .eq("id", schoolId);

  if (error) return fail(error.message);

  await logAudit(
    session.userId,
    session.email,
    currentStatus ? "school.deactivated" : "school.activated",
    "school",
    schoolId,
    schoolId
  );

  revalidatePath("/platform-admin");
  return { ok: true };
}

/**
 * Deletes an institution permanently with its associated content and settings.
 */
export async function deleteSchool(schoolId: string): Promise<ActionResult> {
  const session = await requirePlatformAdmin();

  if (!isSupabaseConfigured) {
    revalidatePath("/platform-admin");
    return { ok: true };
  }

  const serviceClient = createServiceRoleClient();
  const supabase = serviceClient || (await createClient());

  const { data: school } = await supabase
    .from("schools")
    .select("is_default, name")
    .eq("id", schoolId)
    .single();

  // 1. Unlink profiles referencing this school so foreign key constraints do not block
  await supabase.from("profiles").update({ school_id: null }).eq("school_id", schoolId);
  // 2. Remove related records in child tables
  await supabase.from("school_themes").delete().eq("school_id", schoolId);
  await supabase.from("school_pages").delete().eq("school_id", schoolId);
  await supabase.from("school_homepage_sections").delete().eq("school_id", schoolId);
  await supabase.from("school_subscriptions").delete().eq("school_id", schoolId);
  await supabase.from("school_domains").delete().eq("school_id", schoolId);
  await supabase.from("school_invitations").delete().eq("school_id", schoolId);
  await supabase.from("custom_pages").delete().eq("school_id", schoolId);

  const { error } = await supabase.from("schools").delete().eq("id", schoolId);
  if (error) return fail(error.message);

  await logAudit(
    session.userId,
    session.email,
    "school.deleted",
    "school",
    schoolId,
    null,
    { deletedSchoolName: school?.name }
  );

  revalidatePath("/platform-admin");
  return { ok: true };
}

/**
 * Updates an institution's subscription tier or status.
 */
export async function updateSchoolSubscription(
  schoolId: string,
  tier: "free" | "starter" | "pro" | "enterprise",
  status: "active" | "past_due" | "canceled" | "trialing"
): Promise<ActionResult> {
  const session = await requirePlatformAdmin();

  if (!isSupabaseConfigured) {
    revalidatePath("/platform-admin");
    return { ok: true };
  }

  const supabase = await createClient();

  await supabase
    .from("schools")
    .update({ subscription_tier: tier, updated_at: new Date().toISOString() })
    .eq("id", schoolId);

  await supabase
    .from("school_subscriptions")
    .upsert({
      school_id: schoolId,
      plan: tier,
      status,
      updated_at: new Date().toISOString(),
    });

  await logAudit(
    session.userId,
    session.email,
    "subscription.updated",
    "school_subscriptions",
    schoolId,
    schoolId,
    { tier, status }
  );

  revalidatePath("/platform-admin");
  return { ok: true };
}

/**
 * Alias for updating an institution subscription (used by /platform-admin/subscriptions)
 */
export async function updateSubscription(
  schoolId: string,
  tier: "free" | "starter" | "pro" | "enterprise",
  status: "active" | "past_due" | "canceled" | "trialing" = "active"
): Promise<ActionResult> {
  return updateSchoolSubscription(schoolId, tier, status);
}

/**
 * Updates or registers a custom domain for a school.
 */
export async function updateSchoolDomain(
  schoolId: string,
  domain: string
): Promise<ActionResult> {
  const session = await requirePlatformAdmin();
  const cleanDomain = domain.trim().toLowerCase();

  if (!isSupabaseConfigured) {
    revalidatePath("/platform-admin");
    return { ok: true };
  }

  const supabase = await createClient();

  if (cleanDomain) {
    const { data: existing } = await supabase
      .from("school_domains")
      .select("school_id")
      .eq("domain", cleanDomain)
      .neq("school_id", schoolId)
      .maybeSingle();

    if (existing) {
      return fail(`Domain '${cleanDomain}' is already bound to another institution.`);
    }

    await supabase.from("school_domains").upsert({
      school_id: schoolId,
      domain: cleanDomain,
      is_primary: true,
      verified_at: new Date().toISOString(),
    });

    await supabase.from("schools").update({ custom_domain: cleanDomain }).eq("id", schoolId);
  } else {
    await supabase.from("school_domains").delete().eq("school_id", schoolId);
    await supabase.from("schools").update({ custom_domain: null }).eq("id", schoolId);
  }

  await logAudit(
    session.userId,
    session.email,
    "domain.updated",
    "school_domains",
    schoolId,
    schoolId,
    { domain: cleanDomain }
  );

  revalidatePath("/platform-admin");
  return { ok: true };
}

/**
 * Alias for registering/adding a domain (used by /platform-admin/domains)
 */
export async function addDomain(
  schoolId: string,
  domain: string,
  isPrimary: boolean = true
): Promise<ActionResult> {
  return updateSchoolDomain(schoolId, domain);
}

/**
 * Deletes a domain record.
 */
export async function deleteDomain(domainId: string): Promise<ActionResult> {
  const session = await requirePlatformAdmin();

  if (!isSupabaseConfigured) {
    revalidatePath("/platform-admin");
    return { ok: true };
  }

  const supabase = await createClient();
  const { data: dom } = await supabase
    .from("school_domains")
    .select("school_id")
    .eq("id", domainId)
    .single();

  if (dom?.school_id) {
    await supabase.from("schools").update({ custom_domain: null }).eq("id", dom.school_id);
  }

  await supabase.from("school_domains").delete().eq("id", domainId);

  await logAudit(
    session.userId,
    session.email,
    "domain.deleted",
    "school_domains",
    domainId,
    dom?.school_id
  );

  revalidatePath("/platform-admin");
  return { ok: true };
}

/**
 * Creates a brand-new School Administrator account with confirmed email and password.
 */
export async function createSchoolAdmin(formData: FormData): Promise<ActionResult<{ userId: string }>> {
  const session = await requirePlatformAdmin();

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "").trim();
  const fullName = String(formData.get("fullName") ?? "").trim() || "School Administrator";
  const schoolId = String(formData.get("schoolId") ?? "").trim() || null;
  const role = (String(formData.get("role") ?? "admin").trim()) as "owner" | "admin" | "editor" | "viewer";
  const isPlatformAdmin = formData.get("isPlatformAdmin") === "true";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("Please enter a valid email address.");
  }
  if (!password || password.length < 6) {
    return fail("Password must be at least 6 characters.");
  }
  if (!schoolId && !isPlatformAdmin) {
    return fail("Please assign an institution to the school administrator.");
  }

  const serviceClient = createServiceRoleClient();
  if (!serviceClient) {
    return fail("Supabase service credentials are required to provision administrator accounts.");
  }

  let targetUserId: string;

  // Check if user already exists in auth.users
  const { data: listData } = await serviceClient.auth.admin.listUsers();
  const existingUser = listData?.users?.find((u) => u.email?.toLowerCase() === email);

  if (existingUser) {
    targetUserId = existingUser.id;
    const { error: updateErr } = await serviceClient.auth.admin.updateUserById(targetUserId, {
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (updateErr) return fail(updateErr.message);
  } else {
    const { data: newUser, error: createErr } = await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (createErr || !newUser.user) {
      return fail(createErr?.message || "Failed to create user account.");
    }
    targetUserId = newUser.user.id;
  }

  // Upsert profile in public.profiles using service role client to bypass RLS
  const { error: profErr } = await serviceClient.from("profiles").upsert({
    id: targetUserId,
    email,
    full_name: fullName,
    school_id: isPlatformAdmin ? null : schoolId,
    role,
    is_platform_admin: isPlatformAdmin,
    is_active: true,
    updated_at: new Date().toISOString(),
  });

  if (profErr) return fail(profErr.message);

  if (isPlatformAdmin) {
    await serviceClient.from("platform_admins").upsert({ user_id: targetUserId, email });
  } else {
    await serviceClient.from("platform_admins").delete().eq("user_id", targetUserId);
  }

  await logAudit(
    session.userId,
    session.email,
    "user.created",
    "profiles",
    targetUserId,
    schoolId,
    { email, role, isPlatformAdmin }
  );

  revalidatePath("/platform-admin/users");
  return { ok: true, data: { userId: targetUserId } };
}

/**
 * Permanently deletes a user from auth and profiles.
 */
export async function deleteUser(userId: string): Promise<ActionResult> {
  const session = await requirePlatformAdmin();

  if (session.userId === userId) {
    return fail("You cannot delete your own Super Admin account.");
  }

  const serviceClient = createServiceRoleClient();
  if (serviceClient) {
    await serviceClient.auth.admin.deleteUser(userId);
  }

  const dbClient = serviceClient || (await createClient());
  await dbClient.from("platform_admins").delete().eq("user_id", userId);
  await dbClient.from("profiles").delete().eq("id", userId);

  await logAudit(
    session.userId,
    session.email,
    "user.deleted",
    "profiles",
    userId,
    null
  );

  revalidatePath("/platform-admin/users");
  return { ok: true };
}

/**
 * Toggles a user's active/suspended status.
 */
export async function toggleUserActive(userId: string, currentActive: boolean): Promise<ActionResult> {
  const session = await requirePlatformAdmin();

  if (session.userId === userId) {
    return fail("You cannot deactivate your own Super Admin account.");
  }

  const serviceClient = createServiceRoleClient();
  const dbClient = serviceClient || (await createClient());
  const { error } = await dbClient
    .from("profiles")
    .update({ is_active: !currentActive, updated_at: new Date().toISOString() })
    .eq("id", userId);

  if (error) return fail(error.message);

  revalidatePath("/platform-admin/users");
  return { ok: true };
}

/**
 * Resets a user's password directly.
 */
export async function updateUserPassword(userId: string, newPassword: string): Promise<ActionResult> {
  await requirePlatformAdmin();

  if (!newPassword || newPassword.length < 6) {
    return fail("Password must be at least 6 characters.");
  }

  const serviceClient = createServiceRoleClient();
  if (!serviceClient) {
    return fail("Supabase service credentials are required to reset passwords.");
  }

  const { error } = await serviceClient.auth.admin.updateUserById(userId, {
    password: newPassword,
  });

  if (error) return fail(error.message);

  revalidatePath("/platform-admin/users");
  return { ok: true };
}

/**
 * Creates and dispatches an invitation for an institution admin or platform admin.
 */
export async function inviteAdmin(formData: FormData): Promise<ActionResult> {
  const session = await requirePlatformAdmin();

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const schoolId = String(formData.get("schoolId") ?? "").trim() || null;
  const role = (String(formData.get("role") ?? "admin").trim()) as "owner" | "admin" | "editor" | "viewer";
  const isPlatformAdmin = formData.get("isPlatformAdmin") === "true";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("Please enter a valid email address.");
  }

  if (!isSupabaseConfigured) {
    revalidatePath("/platform-admin");
    return { ok: true };
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("school_invitations")
    .insert({
      email,
      school_id: schoolId,
      role,
      is_platform_admin: isPlatformAdmin,
      invited_by: session.userId,
    })
    .select("id, token")
    .single();

  if (error) return fail(error.message);

  await logAudit(
    session.userId,
    session.email,
    "user.invited",
    "school_invitations",
    data.id,
    schoolId,
    { email, role, isPlatformAdmin }
  );

  revalidatePath("/platform-admin");
  return { ok: true, data: { inviteToken: data.token } };
}

/**
 * Updates platform-wide global settings.
 */
export async function updatePlatformSettings(formData: FormData): Promise<ActionResult> {
  const session = await requirePlatformAdmin();

  const platformName = String(formData.get("platformName") ?? "").trim();
  const supportEmail = String(formData.get("supportEmail") ?? "").trim();
  const allowRegistration = formData.get("allowSchoolRegistration") === "true";
  const maintenanceMode = formData.get("maintenanceMode") === "true";
  const announcement = String(formData.get("announcement") ?? "").trim();

  if (!platformName) return fail("Platform name is required.");

  if (!isSupabaseConfigured) {
    revalidatePath("/platform-admin");
    return { ok: true };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("platform_settings")
    .update({
      platform_name: platformName,
      support_email: supportEmail || null,
      allow_school_registration: allowRegistration,
      maintenance_mode: maintenanceMode,
      announcement: announcement || null,
      updated_at: new Date().toISOString(),
    })
    .neq("id", "00000000-0000-0000-0000-000000000000"); // matches any row

  if (error) return fail(error.message);

  await logAudit(
    session.userId,
    session.email,
    "platform_settings.updated",
    "platform_settings",
    null,
    null,
    { platformName, maintenanceMode }
  );

  revalidatePath("/platform-admin");
  return { ok: true };
}
