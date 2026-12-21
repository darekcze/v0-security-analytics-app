# Security analytics app

*Automatically synced with your [v0.app](https://v0.app) deployments*

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/dariuszczechowicz-3084s-projects/v0-security-analytics-app)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/projects/6znML5VFJPt)

## Overview

This repository will stay in sync with your deployed chats on [v0.app](https://v0.app).
Any changes you make to your deployed app will be automatically pushed to this repository from [v0.app](https://v0.app).

## Local checks

Use Node.js 22.13 or later and pnpm 11.25.0. Deployment environments need the same Node.js minimum.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run lint
pnpm run typecheck
pnpm run build
pnpm audit --prod --audit-level high
```

## Tests before each commit

After installing the frozen dependencies, enable the versioned Git hook once in the clone.

```sh
git config --local core.hooksPath .githooks
```

If the clone has a hook manager, call `.githooks/pre-commit` from its pre-commit hook. An ordinary commit runs the linter and type checks on the staged snapshot. The hook uses the dependencies installed in this clone from the matching lockfile.

GitHub Actions runs lint, types, the production build, and a Chromium test on an isolated Linux runner. The browser checks the four dashboard indicators against local demo data. The test process can reach only loopback.

## Deployment

Your project is live at:

**[https://vercel.com/dariuszczechowicz-3084s-projects/v0-security-analytics-app](https://vercel.com/dariuszczechowicz-3084s-projects/v0-security-analytics-app)**

## Build your app

Continue building your app on:

**[https://v0.app/chat/projects/6znML5VFJPt](https://v0.app/chat/projects/6znML5VFJPt)**

## How It Works

1. Create and modify your project using [v0.app](https://v0.app)
2. Deploy your chats from the v0 interface
3. Changes are automatically pushed to this repository
4. Vercel deploys the latest version from this repository
