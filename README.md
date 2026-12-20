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
