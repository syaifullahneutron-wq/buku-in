# Feature plans (PRDs)

Product requirement documents for new features in this boilerplate. Generated and maintained via slash commands in `.agents/commands/` (available as `/generate-prd`, `/review-prd`, etc. in Cursor).

## Workflow

1. **`/explore-feature`** — optional research before writing a PRD
2. **`/generate-prd`** — interview, then write `plans/<slug>.md`
3. **`/review-prd`** — validate the PRD against project conventions before building
4. **`/setup-new-feature`** with `@plans/<slug>.md` — implement the vertical slice
5. **`/verify-feature`** — check implementation against acceptance criteria

## Naming

Use kebab-case slugs that match the feature name:

- `plans/team-invites.md`
- `plans/export-csv.md`

## Status values

Each PRD tracks progress in its **Metadata** section:

| Status       | Meaning                                      |
| ------------ | -------------------------------------------- |
| `draft`      | Initial PRD, not yet reviewed                |
| `reviewed`   | Passed `/review-prd`, ready to implement     |
| `in-progress`| Implementation started                       |
| `done`       | Acceptance criteria met (`/verify-feature`)  |

## Committing

PRDs in this folder are meant to be committed. They serve as the spec of record for features built on this boilerplate.
