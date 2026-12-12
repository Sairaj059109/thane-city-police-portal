# Thane City Police Portal — Safe Implementation Roadmap

This roadmap is intentionally conservative because the current source and deployment do not establish which displayed records are official or whether every backend feature is configured. Do not treat this demo as an approved operational police system.

## Phase 1 — Accuracy and baseline (current priority)
- Never display invented activity as live operational data.
- Keep dashboard metrics unavailable until they are connected to verified database queries.
- Use a header-only CSV import template; users must supply their own authorized station and record values.
- Confirm the current GitHub Pages build and deployment after each change.
- Test English/Marathi switching on every page, including errors and upload/import flows.

## Phase 2 — Data and access safety
- Review Supabase schema, Row Level Security (RLS), Storage policies, and server-side role checks before using real information.
- Confirm users cannot approve themselves, change their own role, read other stations' restricted records, or upload files to unauthorized paths.
- Add audit events for create/update/delete, role changes, document access, and failed authorization where legally and operationally appropriate.
- Establish backup and restore tests.
- Use synthetic test data only until the department authorizes the environment and data handling.

## Phase 3 — Real dashboard and tasks
- Build dashboard cards from verified database queries, with explicit loading, error, empty, and last-updated states.
- Add station/zone filters only when the underlying records have validated station/zone relationships.
- Implement tasks with owner, due date, status, creator, timestamps, and authorization checks.
- Derive overdue and upcoming deadline counts from actual dates; do not hard-code values.

## Phase 4 — Leave and document workflows
- Add a leave module only after the approved leave schema, approval chain, and retention rules are agreed.
- Store circulars/GRs with access-controlled paths, metadata, upload audit history, and safe file-size/type validation.
- Add search and acknowledgement tracking only when data access and retention rules are approved.
- Keep confidential case/personnel data out of public static hosting and unapproved storage.

## Phase 5 — Topic knowledge library
- Organise circulars, laws, GRs, and training PDFs by administrator-defined topic.
- Keep uploads restricted to approved administrators and reads restricted to approved accounts.
- Verify PDF type/size, signed-link expiry, and Storage policies with test accounts.

## Free-hosting constraints
- Supabase free-tier availability and limits may change. Confirm current terms and quotas before relying on it.
- A public repository means its source files are public. Never commit service-role keys, passwords, private records, or other secrets.

## Acceptance checklist before operational use
- [ ] Latest deployment workflow succeeds and the live site loads.
- [ ] No invented values are presented as live metrics or audit events.
- [ ] English and Marathi work across all pages and error states.
- [ ] RLS and Storage policies are independently reviewed and tested with multiple roles.
- [ ] Unauthorized users cannot read or modify restricted records.
- [ ] Backups and restore are tested.
- [ ] Topic PDF Storage policies are tested with admin, approved non-admin, and unapproved accounts.
- [ ] Department owner approves hosting, data handling, access, and retention.

This document is a plan, not a claim that these checks have already passed.
