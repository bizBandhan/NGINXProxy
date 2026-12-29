# Contributing to ProxyGuard

Thank you for your interest in contributing to ProxyGuard! This document provides guidelines and information for contributors.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for everyone.

## How to Contribute

### Reporting Bugs

Before creating a bug report, please check existing issues. When creating a bug report, include:

- Clear descriptive title
- Steps to reproduce the issue
- Expected vs actual behavior
- Environment details (OS, Docker version, ProxyGuard version)
- Relevant logs and screenshots

### Suggesting Features

Feature suggestions are welcome! Please include:

- Clear description of the feature
- Use case and motivation
- Any relevant examples or mockups
- Potential implementation approach (optional)

### Pull Requests

1. Fork the repository
2. Create a feature branch from `main`
3. Make your changes with appropriate tests
4. Ensure all CI checks pass
5. Submit a pull request with a clear description

## Development Setup

See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for detailed setup instructions.

```bash
# Quick start
git clone https://github.com/your-org/proxyguard.git
cd proxyguard
npm install
docker compose -f docker/docker-compose.dev.yml up -d
npm run db:migrate && npm run db:seed
npm run dev
```

## Coding Standards

- **TypeScript** — All code must be typed
- **ESLint** — Follow the configured linting rules
- **Prettier** — Code must be formatted
- **Conventional Commits** — Use the format `type: description`

### Commit Types

| Type | Description |
|------|-------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation |
| `style` | Formatting, no code change |
| `refactor` | Code restructuring |
| `test` | Adding/updating tests |
| `chore` | Maintenance |

## Testing

```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Coverage
npm run test:coverage
```

## Documentation

When adding features, update the relevant documentation:

- `docs/` — Technical documentation
- `README.md` — Project overview
- Inline code comments for complex logic

## Review Process

1. All PRs require at least one review
2. CI must pass (lint, typecheck, tests)
3. Documentation must be updated
4. Breaking changes must be clearly documented

## Questions?

- Open a GitHub Discussion
- Join our Discord community
- Email: contributors@proxyguard.dev
