# 이야기 속으로 (가칭)

Literature role-play web app for elementary Korean classes. Full project rules and decisions: @AGENTS.md is the source of truth; read it before design or content changes.

## Layout
- `web/src` React 19 + TypeScript UI. `web/dist` holds hand-written legacy JS and CSS. Only `web/dist/react/` is generated (a hook blocks edits to it); build it with `npm run build:ui` in `web/`.
- `web/server.js`, `web/server/`, `web/api/index.js` Node server and Vercel function. Postgres via `pg`.
- `docs/planning/논의정리.md`, `docs/planning/UIUX.md` are the design baselines.
- `evidence/media/README.md`: log source and AI history for every added image, video, audio, or font.

## Commands (run in `web/`)
- `npm run typecheck`, `npm test`, `npm run check:ownership`
- Browser journeys: `node tests/<name>.mjs`; use the `verify` skill.
- Before deploy: `/pre-deploy`.

## Rules to keep
- Default scope is all five works, not one pilot.
- Show one action per screen.
- Keep old saved records and edition data intact.
