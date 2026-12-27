# Pulse

A real-time product analytics dashboard built with Next.js and TypeScript. The data
is simulated.

> Built in collaboration with Claude (AI), which wrote the code. Commits
> written by Claude are authored as Claude.

## Run it

Requires Node 22 or later.

```bash
npm install
npm run dev
```

## Checks

`npm run lint`, `npm run typecheck`, `npm test` and `npm run build` all run in CI.

## Structure

| Folder         | Contains                                       |
| -------------- | ---------------------------------------------- |
| `src/app`      | Routes and page composition                    |
| `src/features` | User-facing features                           |
| `src/entities` | Domain types, validation and data source       |
| `src/shared`   | UI primitives and helpers, no domain knowledge |

Imports only point down this list. See
[ADR 1](docs/adr/0001-layered-architecture.md).

## Roadmap

- [x] Architecture, CI, design tokens
- [ ] Live data over SSE, with caching and error states
- [ ] Virtualized table of 100k rows, filters kept in the URL
- [ ] Charts, keyboard navigation, accessibility pass
- [ ] End-to-end tests and performance measurements
- [ ] Deployment and demo
