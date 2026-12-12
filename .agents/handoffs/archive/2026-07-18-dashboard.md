# Dashboard and editable design

2026-07-18 23:34 IST · Codex · Create task dashboard UI · Consolidated into [PLAN.md](../../../PLAN.md) on 2026-12-13

## Summary and scope

Create a functional task dashboard, restore a local preview and begin a Figma-first design that the user can edit.

## Approaches chosen and why

Use quick capture, focus, overdue, waiting and priority groups. Count all filtered rows before limiting the visible lists. Count overdue and waiting task IDs once in the attention total.

## Approaches deliberately rejected

The user asked for individually editable components. A single flattened image would prevent that editing.

## Files and implementation state

On `codex/redesign-revamp`, see `src/app/page.tsx`, `src/features/dashboard/queries.ts` and `src/features/dashboard/quick-capture.tsx`. An [existing Figma file](https://www.figma.com/design/fxKfOMVXVTL7GXIuQ2XhWl) was created.

## Verification in the original session

The dashboard was checked locally during that chat. Figma quota blocked the import and component work then. The current quota and file contents have not been checked.

## Constraints and next steps

Resume the existing file if design work continues. Validate totals against more than six matches and tasks shared across attention groups.
