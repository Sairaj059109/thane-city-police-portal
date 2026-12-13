# Website Control Center setup

The control center is built at `/thane-city-police-portal/admin/` as a separate frontend entry. It uses the existing Supabase Auth project and requires an approved profile with `role = 'admin'` and `is_approved = true`.

## Security architecture

- Browser code contains no GitHub credential or Supabase service-role key.
- `supabase/functions/github-admin/index.ts` verifies the caller with Supabase Auth and checks the profile using server-side service credentials for every action.
- GitHub App credentials stay in Supabase Edge Function secrets.
- Source editing is restricted to `src/**`, `admin/**`, `public/**`, `index.html`, and `vite.config.ts`. Workflow files, dependency manifests, environment files, and Supabase migrations are protected.
- Edits are committed only to an isolated `admin/draft-...` branch. Preview creates a pull request. Publish is rejected unless the PR targets `main`, belongs to the signed-in admin's draft prefix, and all reported check runs have completed successfully.
- Publishing merges the PR; the existing GitHub Pages workflow then builds and deploys the live site.

## One-time setup required

This repository change alone cannot provision external GitHub/Supabase credentials or deploy a Supabase Edge Function.

1. Create a **private GitHub App** owned by the repository owner.
2. Give it repository permissions: **Contents: Read and write**, **Pull requests: Read and write**, **Checks: Read**, **Metadata: Read**. Install it only on `Sairaj059109/thane-city-police-portal`.
3. Copy its App ID, installation ID, and private key into Supabase Edge Function secrets named:
   - `GITHUB_APP_ID`
   - `GITHUB_INSTALLATION_ID`
   - `GITHUB_APP_PRIVATE_KEY`
   Store the PEM private key as a secret; if entered as one line, preserve newlines as `\\n`.
4. Deploy the `github-admin` Edge Function to the same Supabase project used by the portal. Ensure the function has access to the project's normal server-side `SUPABASE_URL`, secret/service-role key, and publishable/anon key.
5. Keep the existing Supabase profile/RLS policies in place. Do not make the profiles table public or expose a service-role key.
6. Merge the reviewed code changes to `main` only after the build check succeeds. The current GitHub Pages workflow deploys the public site on pushes to `main`.

## Using the control center

1. Open `https://sairaj059109.github.io/thane-city-police-portal/admin/`.
2. Sign in using an existing approved admin portal account.
3. Create a draft workspace and edit an allowed source file.
4. Save the draft, create a preview pull request, inspect the diff, and wait for **Build and test** to pass.
5. Use **Publish live** only when ready. Confirm the GitHub Actions deployment completes before relying on the live website.

The preview pull request is a code review, not a fully hosted preview deployment. Never put confidential police records, passwords, tokens, or private keys into source files.
