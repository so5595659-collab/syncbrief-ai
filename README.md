# SyncBrief AI

SyncBrief is a local-first AI collaboration brief builder for turning scattered team updates into clear alignment.

Teams lose time when progress, decisions, blockers, and requests are mixed together across chats and documents. SyncBrief turns multiline updates into typed collaboration signals, recurring work themes, a synchronization readiness score, and a concise next-action brief. It is designed for founders, product teams, engineering groups, and distributed collaborators.

The v0.1 engine is deterministic and transparent. It runs in the browser, requires no API key, and keeps updates local. It is a practical foundation for future model-assisted team synthesis without hiding the source context behind a black-box summary.

## Run

```bash
npm start
```

Then open `http://localhost:4173`.

If `npm` is unavailable, run `node server.mjs` from this folder. The server uses only Node.js built-ins and has no third-party dependencies.

## Features

- Turn multiline team updates into typed collaboration signals
- Detect progress, decisions, blockers, asks, risks, and context
- Cluster themes such as delivery, ownership, product, dependencies, and communication
- Show a transparent alignment readiness score
- Surface the most important blocker or coordination action
- Save the last five local team briefs
- Export a brief as JSON or copy a sync handoff
- Work privately without an account, API key, or network request

## Product thesis

The next generation of AI collaboration tools will reduce coordination loss without flattening the human context behind a project. SyncBrief is an early, inspectable layer for helping teams turn updates into shared understanding and accountable action.

## Architecture

```text
Team updates -> Alignment classifier -> Sync brief
                     |                      |
                     v                      v
                 Local history         Blockers + actions
```

The current engine is an explainable baseline rather than a claim of trained-model intelligence. Future adapters can add owners, due dates, project context, and optional model-assisted synthesis without changing the core sync-brief contract.

## Privacy boundary

No data leaves the browser. There are no third-party packages, remote assets, analytics calls, or API keys in the prototype.

## Roadmap

1. Add owner, due-date, and project fields.
2. Add local search and brief version history.
3. Add dependency graphs and blocker aging.
4. Add optional model adapters with source-preserving summaries.

## Maintainer

This independent open-source prototype is maintained by `so5595659-collab`. See `FOUNDER.md` and `INVESTMENT_THESIS.md` for the project direction.

## Suggested GitHub topics

`artificial-intelligence`, `collaboration`, `team-productivity`, `ai-tools`, `project-management`, `decision-support`, `local-first`, `javascript`.

## License

MIT. See `LICENSE`.
