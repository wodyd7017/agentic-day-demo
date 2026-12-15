# Proto Starter Constitution

## Core Principles

### I. One-Pass Prototype
Resolve the request and its data sources in the spec. Obtain requester approval on one plan
before implementing a working prototype in the repository Codespace. Reapprove scope changes.

### II. Mock External Systems
Run a local mock for each external business integration. Use the existing Postgres and WireMock
services. Keep endpoints and credentials in environment configuration, not application code.
For data chat, use the existing Codespace Copilot capability and keep it read-only.

### III. Shared Design System
Build screens from `ui/` components and tokens. Add a missing primitive there rather than
introducing a second design system. Verify that screens fit desktop and narrow mobile widths.

## Data and Runtime

Load supplied data into Postgres and verify the imported row counts. Use the database for
displayed numbers. Avoid exposing data outside the requested scope. Use `scripts/demo.sh`
to verify the demo against local services.

## Approval and Handoff

Before approval, commit only planning artifacts. After approval, verify build, types, lint
and each mapped feature against the mocks. Open a pull request for requester review; do not merge it.

## Governance

Plans and pull requests must check compliance with these principles. Record amendments with
their rationale and requester approval. Use major versions for changes that break prior rules,
minor for new principles or material extensions, and patch for clarifications.

**Version**: 1.0.0 | **Ratified**: 2026-12-15 | **Last Amended**: 2026-12-15
