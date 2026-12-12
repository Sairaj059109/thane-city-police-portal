# Admin user management setup

The portal's **Admin & audit** page now includes a user creation form and a password reset form. These actions call the server-side Supabase Edge Function at `admin-user-management`.

## Deploy the function

From a trusted computer with the Supabase CLI installed and logged in, run these commands from the repository folder:

```bash
supabase login
supabase link --project-ref wflzuzviubzsamlhjirr
supabase functions deploy admin-user-management
```

Supabase Edge Functions normally receive `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as server-side environment variables. Confirm these are available in the function environment. **Never add the service-role key to GitHub, the Vite frontend, or any public file.**

## How it works

- Only a signed-in account whose existing `public.profiles` row has `role = 'admin'` and `is_approved = true` can call the function.
- Admins can create an Auth account with an initial password and profile, or set another user's password.
- Passwords are sent to Supabase Auth over the authenticated server-side function and are not stored in the repository.
- The UI requires passwords of at least 12 characters.
- Account creation assumes `public.profiles` has the fields `id`, `full_name`, `rank`, `police_station`, `role`, `is_approved`, and `buckle_or_sevarth_id`, with compatible constraints/defaults. Check the actual schema before use.
- The app's current permission model is `admin` or `officer`. The rank/designation field can hold CP/DCP/ACP/Station Admin text, but those are not separate permission roles in this implementation.

## Test before real use

1. Confirm there is at least one trusted, approved admin account.
2. Deploy the function.
3. Open **Admin & audit**, create a test officer using synthetic details, and sign in as that test user in a separate private browser window.
4. Test setting a new password for the test user.
5. Verify a non-admin account cannot invoke the function.
6. Review existing Row Level Security policies on `public.profiles`; the Edge Function enforces the admin check independently, but the existing UI's approve/role buttons also depend on database RLS.

This feature is not confirmed live until the function is deployed to the intended Supabase project and tested. Do not use it for operational accounts or confidential police data until approved by the department's security administrator.
