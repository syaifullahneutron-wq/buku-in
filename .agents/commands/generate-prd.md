# Generate PRD

Turn a feature idea into a complete Product Requirements Document saved to `plans/<feature-slug>.md`.

## Before starting

1. **Clarify scope** if the idea is vague — use AskQuestion when available.
2. **Search the codebase** for similar features (Feedback, Onboarding, Billing, Storage) and reusable packages.
3. **Derive a slug** — kebab-case from the feature name (e.g. "Team Invites" → `team-invites`).

## Output

Write **one file only**: `plans/<feature-slug>.md`. Do **not** implement code.

Set initial `Status: draft` in Metadata.

## PRD template

Use this structure exactly. Fill every section; use "N/A" or "None" when a layer does not apply.

```markdown
# [Feature Name]

## Metadata

- Status: draft
- Apps: saas | marketing | docs | api-only
- Slug: <feature-slug>
- Author / date: [user or agent] / YYYY-MM-DD

## Problem

What user pain this solves and why it matters.

## Goals

- ...

## Non-goals

- ...

## User stories

- As a [role], I want [action] so that [outcome]

## Technical scope (monorepo mapping)

| Layer             | Changes needed     | Notes                                   |
| ----------------- | ------------------ | --------------------------------------- |
| Prisma            | models/enums       | packages/database/prisma/schema.prisma  |
| Validations       | Zod schemas        | packages/validations/src/<feature>/     |
| API               | router + service   | packages/api/src/modules/<feature>/     |
| Queries/Mutations | TanStack hooks     | apps/saas/src/hooks/ or app/(feature)/_hooks/ |
| UI                | pages/components   | apps/saas or apps/marketing             |
| i18n              | EN + ID keys       | packages/i18n                           |
| Env vars          | new vars           | packages/env                            |
| Payments          | if billing-related | packages/payments, packages/shared/src/features.ts |

## Data model (draft)

Prisma sketch with relations to existing models (User, Subscription, etc.).

## API design

| Method | Path | Auth | Description |
| ------ | ---- | ---- | ----------- |

## UI / UX

- Routes and layouts
- Empty, loading, and error states
- Light + dark mode
- Admin-only vs user-facing surfaces

## Auth & permissions

- Public / authenticated / admin
- Ownership rules on writes and deletes

## i18n

- Copy scope: saas, marketing, mail
- Locales: en, id

## Acceptance criteria

- [ ] Testable, checkbox items tied to user stories

## Open questions

- ...

## Implementation notes

- Reference modules to copy (e.g. Feedback in build-a-feature recipe)
- Links to relevant docs or skills

---

**Next steps:** Run `/review-prd` on this file, then `/setup-new-feature` with `@plans/<slug>.md`.
```

## MUST

- Map every feature to patterns in `apps/docs/content/docs/recipes/build-a-feature.mdx`.
- Flag billing (`packages/payments`), storage (`packages/storage`), or auth plugin changes explicitly.
- Include concrete acceptance criteria — each item must be verifiable.
- Ask clarifying questions before writing if scope, apps, or auth model is unclear.

## MUST NOT

- Implement code, migrations, or UI in this step.
- Commit or push unless asked.
- Skip the Technical scope table — it is the handoff to `/setup-new-feature`.

## After writing

Tell the user:

1. Path to the new PRD: `plans/<slug>.md`
2. Suggested next command: `/review-prd @plans/<slug>.md`
