import React from "react";
import { createClient, createServiceRoleClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { requirePlatformAdmin } from "@/lib/supabase/auth";
import { UsersManager, type UserItem, type SchoolOption } from "@/components/admin/platform/UsersManager";
import { MOCK_TENANTS } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export default async function PlatformUsersPage() {
  await requirePlatformAdmin();
  let users: UserItem[] = [];
  let schoolsList: SchoolOption[] = [];

  if (isSupabaseConfigured) {
    try {
      const serviceClient = createServiceRoleClient();
      const supabase = serviceClient || (await createClient());
      const { data: schools } = await supabase
        .from("schools")
        .select("id, name")
        .order("name", { ascending: true });
      if (schools) schoolsList = schools;

      const { data } = await supabase
        .from("profiles")
        .select("id, email, full_name, role, school_id, is_active, is_platform_admin, created_at, schools(name)")
        .order("created_at", { ascending: false });

      if (data) {
        users = data.map((u: any) => ({
          id: u.id,
          email: u.email,
          fullName: u.full_name,
          role: u.role,
          schoolId: u.school_id,
          schoolName: u.schools?.name || "Unassigned / Platform",
          isPlatformAdmin: Boolean(u.is_platform_admin),
          isActive: Boolean(u.is_active),
          createdAt: u.created_at,
        }));
      }
    } catch {
      // Mock fallback
    }
  }

  if (schoolsList.length === 0) {
    schoolsList = Object.values(MOCK_TENANTS).map((t) => ({ id: t.id, name: t.name }));
  }

  if (users.length === 0) {
    users = [
      {
        id: "u-1",
        email: "fadhilbasheer0@gmail.com",
        fullName: "Platform Super Admin",
        role: "owner",
        schoolId: null,
        schoolName: "Global Platform",
        isPlatformAdmin: true,
        isActive: true,
        createdAt: new Date().toISOString(),
      },
    ];
  }

  return <UsersManager initialUsers={users} schools={schoolsList} />;
}
