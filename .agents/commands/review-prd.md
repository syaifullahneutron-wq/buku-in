# Review PRD

Validate a PRD in `plans/<slug>.md` against project conventions before implementation.

## Input

User @-mentions `plans/<slug>.md` (or provides the path).

## Process

1. Read the full PRD.
2. Read `AGENTS.md` and skim `apps/docs/content/docs/recipes/build-a-feature.mdx`.
3. Check every section against the checklist below.
4. Report findings grouped by severity.

## Review checklist

### Architecture (blockers if violated)

- [ ] Product mutations use `@repo/api` + TanStack Query — not Better Auth client, not `"use server"`
- [ ] Shared logic in `packages/*`; UI in `apps/*`
- [ ] Inputs validated with Zod in `@repo/validations`
- [ ] Billing provider selected via `@repo/shared/features` if payments involved

### Completeness

- [ ] Technical scope table covers all affected layers (use N/A where appropriate)
- [ ] API design lists method, path, auth, and description for every endpoint
- [ ] Auth & permissions defined for each write operation
- [ ] Acceptance criteria are testable and map to user stories
- [ ] Apps field matches where UI actually lives

### i18n & UX

- [ ] User-facing copy specifies i18n scope (saas, marketing, mail) and locales (en, id)
- [ ] UI section covers loading, empty, and error states
- [ ] Light + dark mode mentioned if UI changes

### Security & data

- [ ] Ownership rules on writes/deletes
- [ ] No secrets or credentials in the PRD
- [ ] New env vars listed under Technical scope if integrations added

### Scope

- [ ] Non-goals prevent scope creep
- [ ] Open questions flagged for user decision before build

## Output format

```markdown
# PRD review: [Feature name]

## Blockers
Must fix before `/setup-new-feature`.

## Warnings
Should fix; implementation may drift without these.

## Suggestions
Optional improvements.

## Verdict
- [ ] Ready for implementation → update Status to `reviewed`
- [ ] Needs revision → list required edits, keep Status as `draft`
```

## After review

- If **no blockers**: update the PRD `Status:` to `reviewed` in Metadata.
- If **blockers exist**: list required edits; do not change Status.
- Tell the user next step: `/setup-new-feature @plans/<slug>.md`

## MUST NOT

- Implement code in this step.
- Commit or push unless asked.
- Approve PRDs with missing auth rules or `"use server"` in the design.
