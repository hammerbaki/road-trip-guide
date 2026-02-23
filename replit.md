# Atlas Simulator - AI Agent Testing Dashboard

## Overview
A unified simulation system for testing and evaluating two different AI agents:
- **Brand Atlas** (브랜드 아틀라스): Sales/CS agent for brand product support (BlackYak example)
- **Career Atlas** (커리어 아틀라스): Career/psychological counseling agent with RAG-based knowledge retrieval

Users observe AI-vs-AI automatic simulations: AI customer personas (OpenAI gpt-5-mini) converse with Atlas agents, then evaluate conversation quality with mode-specific metrics.

## Architecture
- **Frontend**: React + Vite + TailwindCSS + Shadcn UI
- **Backend**: Express.js with mode-based agent routing
- **RAG Pipeline**: TF-IDF text similarity search over 160 K-JOBS counseling cases (JSONL)
- **AI**: OpenAI via Replit AI Integrations (gpt-5-mini) for client personas and career atlas agent
- **No database**: In-memory only, no persistent data needed

## Key Files
- `shared/schema.ts` - Shared types, personas, metrics definitions
- `client/src/pages/dashboard.tsx` - Main dashboard page
- `client/src/components/mode-switcher.tsx` - Brand/Career mode toggle
- `client/src/components/persona-selector.tsx` - Dynamic persona dropdown
- `client/src/components/chat-panel.tsx` - Chat interface (AI-vs-AI simulation controls)
- `client/src/components/evaluation-dashboard.tsx` - Evaluation metrics panel
- `server/routes.ts` - API endpoints (/api/chat/turn, /api/evaluate/session)
- `server/agents/client-agent.ts` - Client AI agent (OpenAI persona simulation)
- `server/agents/brand-agent.ts` - Brand Atlas mock agent (rule-based responses)
- `server/agents/career-agent.ts` - Career Atlas agent (OpenAI + RAG)
- `server/agents/evaluator.ts` - Mode-based evaluation logic
- `server/rag/retriever.ts` - TF-IDF RAG retriever for K-JOBS counseling cases
- `server/rag/kjobs_cases.jsonl` - 160 counseling case documents

## API Endpoints
- `POST /api/chat/turn` - Send conversation history, get AI client + atlas response pair
- `POST /api/evaluate/session` - Evaluate conversation with mode-specific metrics

## Career Personas
- career-1: 은둔형 청년 (장기 구직 단절)
- career-2: 경력단절 여성 (육아 후 재취업)
- career-3: 신중년 구직자 (은퇴 후 인생 2막)
- career-4: 스펙형 취준생 (실무/면접 경험 전무)

## Brand Personas
- brand-1: 고프코어룩 트렌드 패션 구매자
- brand-2: 겨울 워크샵 단체복 100벌 문의
- brand-3: 아크테릭스와 고민 중인 하이엔드 고객
- brand-4: 친환경 소재를 따지는 에코슈머

## Running
- `npm run dev` starts Express backend + Vite frontend on port 5000
