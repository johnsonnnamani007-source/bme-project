-- Replace the email below with the trusted staff user's Supabase sign-in email,
-- then run this once in the Supabase SQL Editor as the project owner.
do $$
declare
  target_email text := 'replace-with-admin-email@example.com';
  target_user_id uuid;
  updated_users integer;
begin
  if target_email = 'replace-with-admin-email@example.com' then
    raise exception 'Replace target_email with the intended staff account email first.';
  end if;

  select id
    into target_user_id
    from auth.users
    where lower(email) = lower(target_email);

  if target_user_id is null then
    raise exception 'No Supabase Auth user found for %.', target_email;
  end if;

  update auth.users
    set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
          || jsonb_build_object('role', 'admin'),
        updated_at = now()
    where id = target_user_id;

  get diagnostics updated_users = row_count;
  if updated_users <> 1 then
    raise exception 'Expected to update one account, updated %.', updated_users;
  end if;

  raise notice 'Admin role granted to %. Sign out and back in to refresh the session.', target_email;
end
$$;
