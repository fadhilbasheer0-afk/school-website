-- =============================================================================
-- Migration: Strict Super Admin Institution Management Policies
-- Migration date: 2026-11-28
-- =============================================================================
-- Guarantees that:
-- 1. ONLY platform super admins can create new institutions (schools)
-- 2. ONLY platform super admins can delete institutions
-- 3. School admins can only update their own assigned institution
-- 4. Super admin can manage all institutions
-- =============================================================================

-- Ensure helper functions exist
create or replace function public.is_platform_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result boolean;
begin
  select exists (
    select 1
    from public.platform_admins pa
    where pa.user_id = auth.uid()
    union
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.is_platform_admin = true
      and p.is_active = true
  ) into result;
  return coalesce(result, false);
end;
$$;

-- Drop existing school modify policies
drop policy if exists "Only admins can modify schools" on public.schools;
drop policy if exists "Admins can modify their own school or super admin all" on public.schools;
drop policy if exists "Only super admins can create institutions" on public.schools;
drop policy if exists "Only super admins can delete institutions" on public.schools;
drop policy if exists "Super admins or school admins can update institutions" on public.schools;

-- 1. INSERT: ONLY Platform Super Admins can create new institutions
create policy "Only super admins can create institutions"
  on public.schools
  for insert
  to authenticated
  with check (public.is_platform_admin());

-- 2. DELETE: ONLY Platform Super Admins can delete institutions
create policy "Only super admins can delete institutions"
  on public.schools
  for delete
  to authenticated
  using (public.is_platform_admin());

-- 3. UPDATE: Super admin can update any school; school owner/admin can only update their own school
create policy "Super admins or school admins can update institutions"
  on public.schools
  for update
  to authenticated
  using (public.is_platform_admin() or (public.is_admin() and id = public.current_school_id()))
  with check (public.is_platform_admin() or (public.is_admin() and id = public.current_school_id()));

-- 4. SELECT: Public can read active schools, super admin can read all, school admins can read their own
drop policy if exists "Schools are publicly readable" on public.schools;
drop policy if exists "Default school is publicly readable" on public.schools;
create policy "Schools are publicly readable"
  on public.schools
  for select
  using (
    is_active = true
    or public.is_platform_admin()
    or (public.is_admin() and id = public.current_school_id())
  );
