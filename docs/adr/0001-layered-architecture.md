# 1. One-way layers

**Status:** accepted

## Context

The dashboard will grow to include streaming, a large table and charts. Without a
rule, shared code starts to depend on features and nothing can be changed alone.

## Decision

Code lives in `app`, `features`, `entities` and `shared`. Imports go in that
direction only. ESLint enforces it, so the rule does not depend on review.

## Consequences

- An entity can be tested without React.
- Two features that need the same code must move it down a layer.
- There are more folders than an app of this size strictly needs today.
