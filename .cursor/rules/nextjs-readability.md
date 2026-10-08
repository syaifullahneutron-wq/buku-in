# Next.js Codebase Audit & Readability Rules

## Core Focus

Analyze the selected directory or files for maintainability, clean structure, performance bottlenecks, and adherence to modern Next.js conventions.

## 1. Project Architecture & Readability

- **App Router**: Validate that the directory structure maps directly to the standard Next.js App Router format (`app/` for routes, `components/` for shared components, `lib/` for helpers).
- **Naming Conventions**: Enforce kebab-case or lowercase with dashes for folders (e.g., `components/auth-wizard`).
- **Clean Imports**: Flag deep relative imports (e.g., `../../../../components`) and suggest path aliases (e.g., `@/components`).

## 2. Server vs. Client Component Best Practices

- **Default Behavior**: Ensure components are Server Components by default.
- **Client Boundaries**: Ensure `"use client"` is only injected at leaf nodes requiring hooks (`useState`, `useEffect`).
- **Hydration / Async**: Look for Client Components that should be wrapped in `<Suspense>` boundary blocks.

## 3. Data Fetching & Performance Optimization

- **Async Waterfalls**: Check for independent await states and suggest `Promise.all()` to parallelize them.
- **Image Components**: Flag pure HTML `<img>` elements and demand conversion to `next/image` with proper layout attributes.
- **Validation**: Ensure form and API data payloads use schemas like Zod.
