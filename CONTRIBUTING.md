# Contributing to NexusAI

Thanks for your interest in NexusAI. This project is early in development, so clear bug reports, documentation corrections, focused tests and small improvements are valuable.

## Before you start

- Read the [README](README.md), [architecture](docs/ARCHITECTURE.md) and [roadmap](docs/ROADMAP.md).
- Search existing [issues](https://github.com/Inferno2112/NexusAI/issues).
- Open an issue before a major architecture change or new feature so we can agree on scope.
- Do not add a model provider, database dependency or service without explaining the tradeoffs.

## Development workflow

1. Fork the repository and clone your fork.
2. Follow the local setup instructions in the README.
3. Create a branch from the current `main`, such as `docs/setup-guide` or `fix/health-refresh`.
4. Make a small, coherent change. Keep formatting aligned with the existing TypeScript code.
5. Run the relevant checks:

   ```bash
   npm --prefix backend run typecheck
   npm --prefix backend run build
   npm --prefix frontend run lint
   npm --prefix frontend run build
   ```

   The backend test script is currently a placeholder. Describe your manual verification and add focused automated tests when an appropriate test setup is introduced.

6. Commit with a clear message, push your branch and open a pull request against `main`.

## Pull request expectations

Explain the problem, the approach, the changes made, and how you verified them. For user-facing changes, add a genuine screenshot or short recording from a running build. Keep planned functionality clearly marked as planned.

Do not include real API keys, tokens, private documents, local environment files, `node_modules`, or generated build output. Use synthetic or appropriately licensed data for examples.

By submitting a contribution, you agree that it may be distributed under the repository's MIT license. Only submit code and materials you have permission to contribute.

## Reporting problems

Provide reproduction steps, expected and actual behavior, environment details, and safe logs. Remove any personal information and secrets first. Do not post exploitable security details in a public issue; contact the maintainer privately where possible.

Be constructive and respectful in reviews and discussions.
