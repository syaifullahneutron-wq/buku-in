# Explore Feature

Research the codebase before writing a PRD. Output a **research brief**, not a PRD.

## Input

Accept a feature description, problem statement, or rough idea from the user.

## Research areas

Search these locations thoroughly:

| Area | Path |
| ---- | ---- |
| API modules | `packages/api/src/modules/` |
| Database schema | `packages/database/prisma/schema.prisma` |
| Validations | `packages/validations/src/` |
| SaaS data fetching | `apps/saas/src/hooks/`, `apps/saas/src/app/(feature)/_hooks/` |
| SaaS pages / components | `apps/saas/src/app/`, `apps/saas/src/components/` |
| Marketing pages | `apps/marketing/src/` |
| UI primitives | `packages/ui/` |
| Shared features / billing | `packages/shared/src/features.ts`, `packages/payments/` |
| Existing PRDs | `plans/` |
| Feature recipe | `apps/docs/content/docs/recipes/build-a-feature.mdx` |

## Output format

Return a structured research brief in chat (do not create a PRD file unless the user asks):

```markdown
# Research brief: [Feature name]

## Suggested slug
`plans/<feature-slug>.md`

## Similar existing features
- [Module/feature] — what to reuse, file paths

## Reusable packages & components
- ...

## Gaps / net-new work
- ...

## Recommended approach
- Which app(s): saas | marketing | both
- Closest pattern to copy (e.g. Feedback, Onboarding)
- Risks or open decisions

## Next step
Run `/generate-prd` with this context (paste or reference this brief).
```

## MUST

- Cite specific file paths for anything reusable.
- Note if the feature overlaps with billing, storage, admin, or auth.
- Suggest a kebab-case slug for the future PRD.

## MUST NOT

- Write or edit `plans/*.md` unless the user explicitly asks to append findings to a draft.
- Implement code.
- Commit or push unless asked.

## After research

Recommend: **`/generate-prd`** — optionally the user can @-mention this brief when generating the PRD.
