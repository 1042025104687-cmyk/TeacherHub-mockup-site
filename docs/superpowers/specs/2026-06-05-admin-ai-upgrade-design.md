# Admin AI Upgrade Design

## Goal

Enhance the existing admin panel with review-first AI formatting, reusable AI content tools, and practical admin workflow improvements without changing the public site experience.

## Current Project Context

The project is a Next.js app with content stored as JSON files under `content/pages`. The admin editor currently lives in `src/app/admin/page.tsx` and manages page metadata plus structured content blocks. Admin page persistence is handled by `src/app/api/admin/pages/route.ts`, `src/app/api/admin/pages/[slug]/route.ts`, and `src/lib/content.ts`.

The existing content model is block-based, with headings, paragraphs, lists, callouts, quotes, and dividers. The AI upgrade will use that model instead of introducing a separate editor format.

## Scope

The first version includes four connected improvements:

1. Editor AI formatter for selected blocks and full pages.
2. AI content generator for structured teaching resources.
3. AI Tools hub inside the admin panel.
4. Admin workflow upgrades, including search/filtering and a cleaner editor/tools layout.

The first version does not include autonomous publishing, background batch rewriting, student-facing AI, saved AI history, or multi-user role management.

## Architecture

The admin browser sends AI requests to a new server route at `src/app/api/admin/ai/route.ts`. That route checks the same `x-admin-key` admin authentication pattern used by the existing admin pages API. AI provider calls happen only on the server through a new helper in `src/lib/ai.ts`, so API keys are never exposed to the browser.

AI actions and prompt definitions live in `src/lib/aiTools.ts`. Shared TypeScript types for AI actions, requests, and suggestions live close to the AI helpers so both the API route and admin UI can use consistent shapes.

The provider is configurable through environment variables:

- `AI_PROVIDER=openai-compatible`
- `AI_API_KEY`
- `AI_BASE_URL`
- `AI_MODEL`

The first implementation targets an OpenAI-compatible chat completions API. This keeps the project flexible enough to use OpenAI, OpenRouter, local gateways, or similar providers later.

## Admin User Experience

The admin panel gains two AI surfaces.

### Editor AI Assistant

Inside the existing page editor, an AI Assistant card appears near the block editor controls. It supports:

- Format selected block.
- Improve whole page.
- Generate blocks from a prompt.
- Suggest metadata.

AI output appears in a review panel. The review panel shows a summary of the suggestion and the proposed content. The admin can apply, discard, or copy the result. No AI result mutates the current page unless the admin explicitly applies it.

### AI Tools Hub

The admin panel also gains an AI Tools area for reusable generation workflows:

- Revision notes generator.
- Summary generator.
- Exam question generator.
- Essay plan generator.
- Quiz generator.

Each tool collects the topic or text, target level, tone/style, and desired output type. Results can be copied, inserted into the current page as blocks, or used to start a draft new page.

## AI Actions

The supported AI actions are:

```ts
type AiAction =
  | "format-block"
  | "improve-page"
  | "generate-blocks"
  | "suggest-metadata"
  | "tool-revision-notes"
  | "tool-summary"
  | "tool-exam-question"
  | "tool-essay-plan"
  | "tool-quiz";
```

These actions are intentionally explicit. The admin UI picks one action, the API route builds the matching prompt, and the response parser validates the expected output shape.

## AI Response Shape

The server normalizes AI output into one of these suggestion shapes:

```ts
type AiSuggestion =
  | { kind: "block"; block: Block; summary: string }
  | { kind: "blocks"; blocks: Block[]; summary: string }
  | { kind: "metadata"; patch: Partial<PageMeta>; summary: string }
  | { kind: "page-draft"; page: Page; summary: string }
  | { kind: "text"; text: string; summary: string };
```

The model is asked to return JSON. The server parses and validates that JSON before returning it to the browser. If the response is malformed or does not match the expected shape, the route returns an error and the admin page remains unchanged.

## Review-First Guardrails

AI output is never automatically saved or published. Generated or formatted content is treated as a suggestion until the admin applies it.

Guardrails:

- API key remains server-side.
- Admin authentication is required for AI calls.
- AI changes do not auto-save.
- AI changes do not apply without a manual click.
- Malformed AI output never mutates local editor state.
- Existing save, delete, and page loading behavior remains unchanged.

## Admin Workflow Upgrades

The page list should gain search and filtering so the larger content library is easier to manage. Filters should include section and published status. Search should match title, slug, description, and section.

The editor layout should expose the AI Assistant without hiding existing block controls or preview. The AI Tools hub can be a top-level admin view alongside the existing page list and editor views.

## Testing Strategy

The implementation plan should include tests for:

- AI action definitions and prompt selection.
- AI response parsing for valid suggestions.
- AI response parsing rejecting malformed or unsupported output.
- AI API route rejecting unauthenticated requests.
- AI API route returning normalized suggestions from a mocked provider.
- Admin apply logic updating page state only after manual apply.

Existing lint/build checks should still pass.

## Rollout Plan

Implementation should proceed in this order:

1. Add shared AI types, tool definitions, and response parsing.
2. Add configurable AI provider helper.
3. Add secure admin AI API route.
4. Add AI review panel and apply/discard/copy behavior.
5. Add editor AI actions for selected block, whole page, generated blocks, and metadata.
6. Add AI Tools hub workflows.
7. Add page search/filtering and layout improvements.
8. Run lint/build and fix issues.

## Self-Review

The spec has no placeholders. The scope is focused on one admin-AI upgrade and excludes unrelated student-facing or multi-user features. The architecture, UX, data shape, guardrails, and testing strategy are consistent with the existing block-based content model.