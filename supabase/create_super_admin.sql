-- =============================================================================
-- Create / Bootstrap Platform Super Admin Account
-- Email:    fadhilbasheer0@gmail.com
-- Password: SuperAdmin@2026!
-- =============================================================================
-- Run this script in the Supabase SQL Editor (Dashboard -> SQL -> New query).
-- It will:
-- 1. Create or update the auth user with confirmed status and the hashed password.
-- 2. Grant global platform super admin permissions.
-- 3. Enforce strict institution creation policies (only super admin can create).
-- =============================================================================

create extension if not exists "pgcrypto";

do $$
declare
  target_email text := lower('fadhilbasheer0@gmail.com');
  target_password text := 'SuperAdmin@2026!';
  encrypted_pw text;
  target_user_id uuid;
begin
  -- Hash password with bcrypt
  encrypted_pw := extensions.crypt(target_password, extensions.gen_salt('bf'));

  -- Find existing user in auth.users
  select id into target_user_id
  from auth.users
  where lower(email) = target_email
  limit 1;

  if target_user_id is null then
    -- Generate new UUID for user
    target_user_id := gen_random_uuid();

    -- Insert new confirmed user into auth.users
    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      target_user_id,
      'authenticated',
      'authenticated',
      target_email,
      encrypted_pw,
      now(),
      now(),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Platform Super Admin"}'::jsonb,
      now(),
      now(),
      '',
      '',
      '',
      ''
    );
  else
    -- User exists: update encrypted password, ensure email is confirmed
    update auth.users
    set encrypted_password = encrypted_pw,
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"full_name":"Platform Super Admin"}'::jsonb,
        updated_at = now()
    where id = target_user_id;
  end if;

  -- 1. Upsert into public.profiles as Platform Super Admin
  insert into public.profiles (
    id,
    school_id,
    email,
    full_name,
    role,
    is_active,
    is_platform_admin
  ) values (
    target_user_id,
    null,
    target_email,
    'Platform Super Admin',
    'owner',
    true,
    true
  )
  on conflict (id) do update set
    school_id = null,
    role = 'owner',
    is_active = true,
    is_platform_admin = true,
    updated_at = now();

  -- 2. Upsert into public.platform_admins
  delete from public.platform_admins
  where lower(email) = target_email
    and user_id <> target_user_id;

  insert into public.platform_admins (user_id, email)
  values (target_user_id, target_email)
  on conflict (user_id) do update set
    email = excluded.email,
    updated_at = now();

  raise notice 'Super Admin % is configured with password %', target_email, target_password;
end;
$$;

-- Apply strict institution management RLS policies
drop policy if exists "Only admins can modify schools" on public.schools;
drop policy if exists "Admins can modify their own school or super admin all" on public.schools;
drop policy if exists "Only super admins can create institutions" on public.schools;
drop policy if exists "Only super admins can delete institutions" on public.schools;
drop policy if exists "Super admins or school admins can update institutions" on public.schools;

create policy "Only super admins can create institutions"
  on public.schools
  for insert
  to authenticated
  with check (public.is_platform_admin());

create policy "Only super admins can delete institutions"
  on public.schools
  for delete
  to authenticated
  using (public.is_platform_admin());

create policy "Super admins or school admins can update institutions"
  on public.schools
  for update
  to authenticated
  using (public.is_platform_admin() or (public.is_admin() and id = public.current_school_id()))
  with check (public.is_platform_admin() or (public.is_admin() and id = public.current_school_id()));
