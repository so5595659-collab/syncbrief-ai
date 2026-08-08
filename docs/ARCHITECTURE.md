# Architecture

## Runtime

SyncBrief AI is a zero-dependency browser application served by a small Node.js static server.

```text
index.html + styles.css
          |
          v
       app.js -> alignment-engine.js -> sync brief
          |
          v
      localStorage + JSON export
```

## Alignment classifier

`alignment-engine.js` treats each non-empty line as a team update and classifies it using transparent markers and keyword groups. It identifies progress, decisions, blockers, asks, risks, and broad work themes. The resulting brief includes counts, gaps, a readiness score, and a coordination action.

## Privacy boundary

No data leaves the browser. There are no third-party packages, remote assets, analytics calls, or API keys in the prototype.

## Extension points

- Add owner, due-date, and project context.
- Add local search and brief version history.
- Add dependency graphs and blocker aging.
- Replace individual rules with optional model adapters.
