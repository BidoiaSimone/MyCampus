# Checkpoint E — Environment, CI/CD, release (MyCampus)

*State of the project on 29 December 2026, `main` = `5b16d96`. First version: 11 December 2026.*

## Opening line (if needed)

"Anyone on the team can rebuild MyCampus from scratch with five commands. We tried it for real on 11 December, in a clean clone, and it was **red**: lint and type checking were failing on `main`, and so were 3 database tests out of 113. Nobody had noticed, because the checks only ran when somebody remembered to run them. So we added a CI. Its first three runs on `main` failed, we fixed the causes, and it has been green since 14 December. Our main risk is still the one from Checkpoint C: **wrong data** that sends a student to the wrong place."

Every claim below is in one of three groups:

- **Demonstrated:** we ran it or saw it, and there is evidence (file, commit, CI run).
- **Planned:** decided or proposed, not done yet.
- **Not verified:** it may be true, but we have not checked it.

---

## 1. Environment

### Pinned versions

| What | Version | Where it is pinned |
|---|---|---|
| Node | 24 | [`.nvmrc`](../../.nvmrc) |
| Bun | 1.4.2 | `package.json` → `packageManager`; the CI uses the same one |
| JS dependencies | exact versions | `bun.lock`, installed with `bun install --frozen-lockfile` |
| Expo SDK | 58, with React Native 0.88.2 and TypeScript 6.0 | `package.json` + `bun.lock` |
| Supabase CLI | 2.122.1 | `bun.lock`; the CI uses the same one |
| PostgreSQL | major version 17 | `supabase/config.toml` |
| Database schema | 30 migrations, the last is `20261211190000_floor_plan_images` | `supabase/migrations/` |

**Not pinned:** Docker Desktop, macOS, and the Python tools used only to redraw maps and floor plans (`scripts/`). The Supabase Docker images depend on the CLI version and, after `supabase link`, on a local cache (see below).

### Rebuilding from a clean clone

```bash
bun install --frozen-lockfile   # exact dependencies from bun.lock
bun run check                   # lint + type checking + Jest
bun run db:start                # Supabase in Docker
bun run db:reset                # database from zero: migrations + seed + bucket files
bun run db:test                 # pgTAP tests in supabase/tests/database/
```

### Configuration

- **`.env.example`** is copied to `.env.local`, which is not in git. It contains the URL of the **cloud** project; to work locally, replace it with the URL and key printed by `bun run db:start`.
- **The database lives in two places:** a local copy for each developer (Docker) and the cloud project. A change reaches the cloud only after the tests of the new feature pass.

### Knowing what is running

- **App version:** `0.1.0` in `app.json` and `package.json`. The app does not show it on screen yet.
- **Database version:** the last applied migration, printed by `bun run db:reset`.
- **Release tag:** none yet (see *Release*).

### Before and after

| Step | 11 December, clean clone on macOS | 29 December, CI on Linux |
|---|---|---|
| Install | OK | OK |
| Lint | **6 errors** | OK |
| Type checking | **6 errors**, on `main` since 7 December | OK |
| Jest | 139 tests passed | 155 tests passed |
| Migrations + seed | OK | OK |
| pgTAP | **110 of 113** | 113 of 113 |
| Evidence | [`evidence/rebuild-pulito.md`](evidence/rebuild-pulito.md) (in Italian) | [CI run on `5b16d96`](https://github.com/BidoiaSimone/MyCampus/actions/runs/52608643133) |

Every CI run is also a clean rebuild: it starts from an empty machine with no `.env.local` and no cloud link.

The first rebuild also taught us two things about the environment:

1. **Bun:** one machine had 1.4.5 while the project declares 1.4.2.
2. **Supabase images can differ between machines:** `supabase link` saves the cloud project's image versions in `supabase/.temp/`, which is not in git, and `db:start` then uses them. On one machine it asked for an image that could not be downloaded. A clone without `link`, like the CI, uses the CLI defaults.

### Summary — Environment

| Demonstrated | Planned | Not verified |
|---|---|---|
| Pinned versions of Node, Bun, dependencies, Supabase CLI and Postgres | Use the declared Bun version on every machine | A rebuild on Windows |
| Clean rebuild on macOS (red, 11 December) and on Linux in the CI (green) | Show the app version in the profile | That the CLI's default Supabase images behave exactly like the cloud ones |
| Version `0.1.0` in `app.json` and `package.json` | Decide how to keep local Supabase images aligned | Which migrations are applied in the cloud today |

---

## 2. CI/CD

### Team and process

| Member | Main responsibility |
|---|---|
| Simone | Database and migrations |
| Alberto | Most of the interface |
| Giorgia | Backend, data collection and verification |
| Elena | Backend and data collection; also added the map zoom (PR #40) |

Giorgia and Elena started working on the app recently.

**How a change gets in:** a branch per feature or fix → pull request to `main` → CI → merge.

**Reviews.** Until mid-December we mostly reviewed in person, working together, so those reviews are **declared, not demonstrated**. Some recent ones are recorded on GitHub: PR #40 was approved by Simone and PR #41 by Giorgia. PR #42 was merged without a recorded review.

| Question | Our rule (proposal, to be confirmed by the team) |
|---|---|
| Who merges? | The **reviewer**, after approving on GitHub |
| Who fixes a red CI? | The **author** of the pull request |
| Who authorizes a release? | **Simone and Alberto together** |

### Technology

File: [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml). It runs on every pull request to `main` and on every push to `main`.

- **Job `check`** (about 40 seconds): installs the locked dependencies and runs lint, type checking and Jest.
- **Job `database`** (about 2 minutes): starts a temporary Supabase, applies all the migrations from zero and runs the pgTAP tests. It uses no secrets and never touches the cloud.
- **Artifacts:** each job saves its log, even when it fails. There is no installable app artifact yet, because EAS is not configured.
- **Continuous deployment:** there is none. Migrations go to the cloud by hand, after a merge with a green CI.

**Protection of `main`** (GitHub rulesets): changes need a pull request, force pushes and deletion are blocked, and since 14 December the jobs `check` and `database` must pass. Two limits, as configured today:

- The number of **required approvals is 0**, so a review is a team rule that GitHub does not enforce.
- Repository admins, plus two accounts listed by name, **can bypass** the rules.

### What the CI showed us

| 14 December, runs on `main` | `check` | `database` |
|---|---|---|
| [CI added](https://github.com/BidoiaSimone/MyCampus/actions/runs/49251607600) (PR #34) | red | red |
| [README updated](https://github.com/BidoiaSimone/MyCampus/actions/runs/49251940395) (PR #35) | red | red |
| [Lint, types and Zattere test fixed](https://github.com/BidoiaSimone/MyCampus/actions/runs/49252288537) (PR #33) | **green** | red |
| [News test fixed](https://github.com/BidoiaSimone/MyCampus/actions/runs/49256215061) (PR #36) | green | **green** |

The errors were already on `main` before the CI: it did not create them, it made them visible. Later changes, such as the map zoom (PR #40) and its fix (PR #42), were merged with both jobs green.

### Summary — CI/CD

| Demonstrated | Planned | Not verified |
|---|---|---|
| One branch and one pull request per change | Require 1 approval on GitHub and remove the bypass | Reviews done in person before mid-December |
| CI from red to green, with the runs linked above | A pull request that is red on purpose, to show that the merge is blocked | That every task starts from an issue: we have one full example (issue #39 → PR #40) |
| `main` protected: pull request and both CI jobs required (with a bypass for admins) | Confirm who merges, who fixes and who releases | |
| Approvals recorded on PR #40 and #41 | | |

---

## 3. Release

### Who decides, and when

Simone and Alberto authorize a release together (proposal). **Release 0.1.0** is the version with the floor plans of Alfa and Zeta. We did not tag it on 11 December, because the clean rebuild had failed. The checks are green now, so what is missing is the authorization and the `v0.1.0` tag.

### Exposure: who gets a change, and how much at a time

- **One campus at a time:** Scientifico first, then San Giobbe and Zattere. Users only see the campus they chose.
- **One building and one feature at a time** (Checkpoint B): classrooms first, then services such as microwaves.
- **Moderators first:** a new place waits in *To review* until a moderator checks it, and whoever entered it cannot verify it ([ADR 0010](../adr/0010-revisione-moderatori.md)).

### Signal from users

There is **none today**: we find out that a place is wrong only if someone on the team notices. Our minimal proposal is a *Wrong info?* button on the place page. The reported place goes back to *To review*, and we measure the number of reports per place.

### Recovery

| Failure | How we go back | Status |
|---|---|---|
| Wrong migration | A **new corrective migration**, tested locally and in the CI before the cloud. Applied migrations are never edited | Method in place, no real case so far |
| Wrong data (place, floor, room) | A **moderator** sends the place back to review, or deletes it and enters it again | The functions exist and are tested; no real case recorded |
| Wrong app version | Republish the previous **EAS Update** | Planned: EAS is not configured and the app is not distributed yet |

### Controls in proportion to the risk

A wrong icon costs little; a wrong floor can make a student late for an exam. So place data gets two independent controls, and the rest gets one:

- **Automated tests:** 113 pgTAP checks on permissions and rules, run on every pull request.
- **A second person:** a moderator verifies each place, and it cannot be the person who entered it.

### Open questions

- **Backups:** which Supabase plan we use and whether it includes them. Migrations and seed can recreate the schema and the sample data, but **not** the data moderators enter in the cloud.
- **Inactivity:** if the free project is paused after a period without use, who notices and who restarts it?

### Summary — Release

| Demonstrated | Planned | Not verified |
|---|---|---|
| Campuses added one at a time, each with its own migration | Tag `v0.1.0` | Backups of the cloud project |
| Verification by a second person, covered by tests | *Wrong info?* button | Pause of the free project after inactivity |
| Release 0.1.0 held back because the clean rebuild failed | App recovery with EAS Update | That the places already entered were all checked on site |
| Migrations tested from zero in the CI | | Useful feedback from real users: none collected yet |
