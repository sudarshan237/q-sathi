# HANDOFF.md: Q-Sathi (Smart Hospital Queue Management)

> For any AI assistant (Claude, Gemini, other) continuing this project: read this whole file first, then ask which task I want.

## 1. What this is
Q-Sathi is a staff-assisted digital OPD queue system for government hospitals. It is a student final project built manually by a beginner. It uses synthetic data only. It is a prototype and is NOT assessed for real hospital use.

Flow: reception registers a patient and a token is issued, the TV display shows the token (no name), the doctor calls the next patient, status updates, and the admin sees analytics.

## 2. Stack (everything on free plans, no card)
- Next.js (App Router) + TypeScript + Tailwind, in this repo
- Supabase Free: Postgres, Auth, Row Level Security
- GitHub (private repo) -> Vercel Hobby (auto-deploys on `git push`)
- Updates are by polling every 3 to 5 seconds. NOT realtime. Never describe it as instant.

## 3. Non-negotiable rules
1. Security lives in the database (RLS + security-definer functions). Hiding buttons in the UI is not security.
2. Tables are read-only for logged-in users. All writes go through functions: `issue_token`, `call_next`, `move_token`.
3. Public screens (`/display`, `/`) use only the views `display_queue` and `public_departments` and the function `track_token`. NEVER expose patient names publicly.
4. Token numbers come from `queue_counters` using `insert ... on conflict do update`, which locks the row. Never use `max(number)+1`.
5. Schema changes: add a NEW numbered file `db/00N_name.sql` and run it in the Supabase SQL Editor. Never edit `001_schema.sql` after it has run. Use `create or replace function`. Drop first if arguments or return type change. Every new table needs RLS enabled, a policy and a deliberate grant.
6. Never use the `service_role` key anywhere. Never ask the user for keys or passwords. Ask only for the first red error line and the file name.
7. Never put real patient data into the system.

## 4. Environment variables (`.env.local`, project root, git-ignored)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `RECEPTION_PASSWORD` (local only; used by `scripts/concurrency.mjs`; do NOT add to Vercel)

On Vercel, only the first two are set.

## 5. File map
| Path | Purpose |
|---|---|
| `db/001_schema.sql` | Whole database: tables, functions, RLS, views, demo data |
| `lib/supabase.ts` | Supabase client |
| `lib/types.ts` | Shared types, `AVG_CONSULT_MINUTES = 6` (an assumption), priority reasons |
| `lib/queue.ts` | `compareTokens` (priority first, then number) and `istToday()` (Asia/Kolkata) |
| `lib/useLive.ts` | Polling hook |
| `components/RequireRole.tsx` | Login form + role gate for staff pages |
| `app/page.tsx` | Public home: token tracker + department status |
| `app/reception/page.tsx` | Register patient, issue token, printable slip, cancel, requeue |
| `app/doctor/page.tsx` | Call next, start, absent, complete |
| `app/display/page.tsx` | Public waiting-room TV (no names) |
| `app/admin/page.tsx` | Daily stats (`admin_stats`) |
| `scripts/concurrency.mjs` | Fires 50 parallel `issue_token` calls; expect `succeeded: 50 | unique numbers: 50` |

## 6. Database summary
Tables: `hospitals`, `departments`(prefix, counter), `memberships`(user_id, hospital_id, role), `queue_counters`, `queue_tokens`, `token_events`(audit log).
Roles: receptionist, doctor, nurse, admin.
Functions: `ist_today`, `has_role`, `issue_token`, `call_next`, `move_token`, `track_token`, `admin_stats`.
Views: `display_queue`, `public_departments`.

State machine (enforced inside `move_token` and `call_next`):
| From | To | Allowed roles | Via |
|---|---|---|---|
| waiting | called | doctor, nurse, admin | `call_next` ONLY (priority order, one active patient per department) |
| called | in_consultation | doctor, admin | `move_token` |
| called | no_show | doctor, nurse, admin | `move_token` |
| in_consultation | completed | doctor, admin | `move_token` |
| waiting | cancelled | receptionist, admin | `move_token` |
| no_show | waiting | receptionist, admin | `move_token` |

Priority: age 60+ is automatic, or reception flags it. `call_next` serves priority first. After 3 priority calls in a row, one normal patient is served (anti-starvation).

Demo users (created manually in Supabase Auth, "Auto Confirm User" ticked): `reception@demo.com`, `doctor@demo.com`, `admin@demo.com`. Each has a role via the `memberships` inserts at the bottom of `001_schema.sql`.

## 6a. Demo checklist (also the test list)
1. Home shows departments.
2. Reception issues `G-001` (Ravi, 30) and a priority token (Sita, 68).
3. `/display` shows tokens and no names.
4. The doctor (private window) clicks Call next, and Sita is called first.
5. Home tracker: the called token says "Your turn"; a waiting token shows the "ahead" count.
6. Start consultation, then Complete. Absent, then Requeue.
7. `/admin` works for admin and says "Access denied" for the doctor.
8. The concurrency script prints 50 / 50.
9. Reset demo data: `truncate token_events, queue_tokens, queue_counters;`

## 7. Run, deploy, edit (Windows, VS Code terminal)
- If PowerShell blocks npx: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`, or use Command Prompt.
- Run locally: `npm run dev` (stop: Ctrl+C), then open http://localhost:3000. Check with `npm run build` before pushing.
- Publish or update: `git add .`, `git commit -m "message"`, `git push`. Vercel redeploys by itself. Rollback: Vercel -> Deployments -> older one -> Promote to Production.
- Supabase Free pauses after about 1 week idle. Click Restore in the dashboard before any demo.

## 8. Honest claims
Can claim (proven or enforced in the database): duplicate-free tokens (proven by the script), valid status transitions, per-role permissions, no names on public screens, fair priority.
Must NOT claim: realtime or instant updates, a measured wait time (`ahead x 6 min` is an assumption; the admin average is the measurement), or hospital readiness.

## 9. Known limits (say them in the viva)
Guessable token labels (G-001), no rate limit on `track_token`, any staff member of a hospital can read that hospital's patient names, one-hospital demo with no super-admin, TV "Next" order is approximate (the database is the authority), no notifications, no offline mode.

## 10. Backlog (do in this order, one at a time, each tested before the next)
1. Automated tests for the state machine and role permissions (SQL or pgTAP).
2. Rate limit or obfuscate the public tracker.
3. Hindi/Kannada UI (a native speaker must verify the text).
4. Realtime for staff pages.
5. Port the core to Spring Boot + PostgreSQL (`@Transactional`, `SELECT ... FOR UPDATE SKIP LOCKED`, Testcontainers). The user targets Java backend roles, so this is the career-relevant version.

## 11. How the assistant should work with this user
The user is a beginner on Windows. Give click-by-click steps and exact file paths. Give complete files, not fragments. Keep answers concise. Do not skip tests. If something is unverified, say so. Before giving code, ask which file or error they are on, and ask for the first red error line plus the file name.

## 12. Status (the user ticks these)
- [ ] Supabase project + 3 users + SQL run (`memberships` count = 3)
- [ ] All files created and saved
- [ ] `npm run build` passes
- [ ] Local checks pass
- [ ] Concurrency script = 50 / 50
- [ ] Pushed to GitHub
- [ ] Deployed on Vercel and checks repeated on the public URL