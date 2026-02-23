# Atlas Simulator - AI Agent Testing Dashboard

## Overview
A unified simulation system for testing and evaluating two different AI agents:
- **Brand Atlas** (브랜드 아틀라스): Sales/CS agent for brand product support (BlackYak example)
- **Career Atlas** (커리어 아틀라스): Career/psychological counseling agent

Users can switch between modes, select personas, chat with mock agents, and evaluate conversation quality.

## Architecture
- **Frontend**: React + Vite + TailwindCSS + Shadcn UI
- **Backend**: Express.js with mode-based agent routing
- **No database**: In-memory only, no persistent data needed

## Key Files
- `shared/schema.ts` - Shared types, personas, metrics definitions
- `client/src/pages/dashboard.tsx` - Main dashboard page
- `client/src/components/mode-switcher.tsx` - Brand/Career mode toggle
- `client/src/components/persona-selector.tsx` - Dynamic persona dropdown
- `client/src/components/chat-panel.tsx` - Chat interface
- `client/src/components/evaluation-dashboard.tsx` - Evaluation metrics panel
- `server/routes.ts` - API endpoints (/api/chat/turn, /api/evaluate/session)
- `server/agents/brand-agent.ts` - Brand Atlas mock agent
- `server/agents/career-agent.ts` - Career Atlas mock agent
- `server/agents/evaluator.ts` - Mode-based evaluation logic

## API Endpoints
- `POST /api/chat/turn` - Send message, get agent response (routes by mode)
- `POST /api/evaluate/session` - Evaluate conversation with mode-specific metrics

## Running
- `npm run dev` starts Express backend + Vite frontend on port 5000
