---
name: payments-providers
description: Multi-provider billing (Mayar, Polar, Midtrans, Doku). Use when working on subscriptions, checkout, webhooks, or payment provider selection.
---

# Payments providers

## Selection

Active provider is `features.paymentsProvider` in `packages/shared/src/features.ts` (`PaymentProvider` enum). Do not hardcode a single gateway in UI or API without checking this flag.

## Where

- Feature flag: `packages/shared/src/features.ts`
- API billing module: `packages/api/src/modules/billing/`
- Provider adapters: `packages/api/src/modules/billing/adapters/{mayar,polar,midtrans,doku}/`
- Shared payments package: `packages/payments/`
- Env keys: root `.env.example` / `packages/env`

## Rules

1. Add or change provider behavior behind the adapter interface used by `billing/service.ts`.
2. Keep provider-specific secrets in env — never commit them.
3. Stub/unimplemented providers should fail clearly via existing stub patterns.
4. SaaS subscription UI should call billing endpoints through TanStack Query hooks, not direct provider SDKs in the browser.
