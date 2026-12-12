# Architecture walkthrough

2026-07-25 04:42 IST · Codex · Explain project architecture · Consolidated into [PLAN.md](../../../PLAN.md) on 2026-12-13

## Summary and scope

Explain the stack, request flow and file layout of the checkout inspected in that chat.

## Approaches chosen and why

The historical walkthrough traced App Router pages through feature-owned actions and queries to Drizzle, PostgreSQL and Blob attachment handlers. It documented the existing implementation.

## Approaches deliberately rejected

No new alternative was rejected during this read-only walkthrough.

## Files and implementation state

No files changed. The original `src/features` and `src/components` paths describe the earlier tree. The preview uses `src/presentation`, `src/domain`, `src/services` and `src/repositories`.

## Verification in the original session

Source inspection only. There were no new runtime results.

## Constraints and next steps

Check `tsconfig.json` aliases and the current branch before following old paths.
