# Atlas Simulator - AI Agent Testing Dashboard

## Overview
A unified simulation system for testing and evaluating three different AI agents:
- **Brand Atlas** (브랜드 아틀라스): Multi-brand sales/CS agent supporting BlackYak (outdoor), KleanNara (household goods), and KAIM (대한내과학회, medical association)
- **Career Atlas** (커리어 아틀라스): Career/psychological counseling agent with RAG-based knowledge retrieval
- **C-Level Atlas** (정무감각 아틀라스): KleanNara CEO consulting agent with 12-section RAG knowledge base (317 lines), 3-step report flow (Intake→Report→Insight), 4 response principles (hallucination prevention, financial caution, balanced tone, alternative proposal)

Users can either observe AI-vs-AI automatic simulations (AI customer personas converse with Atlas agents) or directly chat with Atlas agents in manual mode. All three modes support evaluation with mode-specific metrics.

## Architecture
- **Frontend**: React + Vite + TailwindCSS + Shadcn UI
- **Backend**: Express.js with mode-based agent routing
- **RAG Pipeline**: TF-IDF text similarity search over 235 documents (160 K-JOBS counseling cases + 75 manual knowledge chunks: dialogue scripts, decision trees, welfare services, counseling techniques, form guides) from CAREER_rag_knowledge_base.jsonl
- **AI**: OpenAI via Replit AI Integrations (gpt-4o-mini, 128K context) for all agents (client, brand, career, evaluator, knowledge-extractor)
- **Sliding Window**: Conversation history trimmed to last 10 messages (5 turns) before API calls to manage token usage while preserving full knowledge base injection
- **Database**: PostgreSQL (Neon-backed) via Drizzle ORM for persistent conversation history

## Conversation Flow (Atlas-First Greeting)
- First turn: Backend detects empty conversationHistory and returns atlas greeting only (client_message: null)
- Greetings are hardcoded per mode/brand in server/routes.ts

### Manual Mode (직접 상담):
- On mode entry, greeting auto-fetches after 800ms delay (useEffect + greetingFetchedRef guard)
- Greeting appears with typewriter animation (8ms/3-char chunks) via TypewriterBubble
- Input disabled during loading and typewriter animation (isBusy = isLoading || isTyping)
- User types messages after greeting typewriter completes
- Subsequent atlas responses appear instantly with fade-in animation (no typewriter)

### Auto Mode (자동 시뮬레이션) Chain Reaction:
- "시뮬레이션 시작" → greeting fetched + typewritten (fast), client API called in parallel
- API returns both client_message AND atlas_message; both stored in pendingChainMsgs array
- useEffect dequeues pendingChainMsgs one-by-one after typing/fade-in completes
- After greeting typewriter completes → client message fade-in → atlas message fade-in
- After chain completes → "다음 턴 진행" button enabled
- Subsequent turns: messages appear instantly with fade-in (no typewriter delay)
- Full conversation history (greeting + client + atlas) preserved for next turn API calls

### Typewriter Optimization:
- Speed: 8ms delay, 3-char chunks (~375 chars/sec) — only on first greeting
- Click-to-skip: Clicking typewriter bubble instantly shows full text
- Subsequent messages: No typewriter, uses CSS fade-in animation (animate-in fade-in duration-300)

## Voice Conversation Optimization
All agent prompts (client, brand, career) enforce these rules at the top of system prompts:
1. Short turns: 1-3 sentences, max ~150 chars per turn (ping-pong/tiki-taka style)
2. No special characters: No (), [], *, #, or action stage directions — pure dialogue text only
3. Natural spoken Korean (구어체): Conversational phone-call style, not formal written style

## ElevenLabs TTS Integration
- **Voice Mode Toggle**: Segmented control [텍스트 | 음성] in ChatPanel header, persisted to localStorage
- **Backend Proxy**: `POST /api/tts` endpoint proxies to ElevenLabs API (key via Replit connector, never exposed to frontend)
- **Model**: eleven_multilingual_v2, stability=0.5, similarity_boost=0.75
- **Voice Separation (Role-based)**: `/api/tts` accepts `role` parameter ("atlas" | "client") to select different voices
  - Atlas (상담사): Rachel (21m00Tcm4TlvDq8ikWAM) — warm, trustworthy female voice
  - Client (고객 AI): Drew (29vD33N1CtxCmqQRPOHJ) — casual male voice
- **Audio Playback**: HTML5 Audio element via useRef, auto-plays on atlas responses when voice mode active
- **Bidirectional Auto-Sim TTS**: In auto mode + voice, BOTH client AI and atlas AI messages are spoken via TTS with different voices. Turn sync: client audio → atlas audio → next turn enabled
- **Cost Optimization**: TTS API only called when voiceMode === "voice"; text mode bypasses entirely
- **Character Limit**: 1000 chars enforced in endpoint validation
- **Stop on Change**: Audio stops on turn change, mode switch, reset, session switch via AbortController + audio.pause()
- **Turn Synchronization (Auto Mode)**: `playTTS(text, role)` returns Promise that resolves on `audio.onended`. `isAudioPlaying` state gates `pendingChainMsgs` dequeue — messages play one at a time (client then atlas)
- **Barge-in (Manual Mode)**: User sending message or pressing mic calls `stopAudio()` first, interrupting agent speech
- **Key Files**: `server/tts/elevenlabs.ts` (TTS service + `getVoiceIdForRole()`), `POST /api/tts` in `server/routes.ts`

## Browser STT (Speech-to-Text)
- **API**: `window.SpeechRecognition` / `webkitSpeechRecognition` (Chrome/Edge/Safari)
- **Hook**: `client/src/hooks/use-speech-recognition.ts` — `useSpeechRecognition(lang, onResult)` returns `{ isListening, transcript, interimTranscript, error, isSupported, startListening, stopAndSend, cancelListening }`
- **Language**: ko-KR (Korean), continuous=true, interimResults=true
- **Toggle-to-Talk UX**: Mic button is a toggle (start/stop), NOT push-to-talk. First click starts recognition, second click stops and sends accumulated text. Browser auto-end is countered by re-calling `recognition.start()` in `onend` handler.
- **Mic-Only UI (Voice Mode)**: When voiceMode="voice" in manual mode, text input is completely hidden. Large centered mic button (w-20 h-20) with "🎤 마이크를 눌러서 말씀하세요" guidance. While recording, shows "녹음 중... (다시 누르면 전송)" and button turns red with Send icon.
- **Interim Text Rendering**: During recording, accumulated final + interim transcripts displayed in a bordered text box above mic button. Final text in normal color, interim in italic muted color, with pulsing cursor.
- **Flow**: Mic click → recognition.start() → continuous listening (auto-restarts on browser end) → interim text shown live → user clicks mic again → recognition.stop() → accumulated text sent to AI → TTS response plays

## Multi-Brand Architecture
- `BrandType`: "blackyak" | "kleannara"
- Brand selector appears only in Brand Atlas mode
- BlackYak: OpenAI-powered responses with knowledge base from `server/data/blackyak_knowledge.md`
- KleanNara: OpenAI-powered responses with knowledge base from `server/data/kleannara_knowledge.md`
- Brand switching resets persona selection and chat history

## Key Files
- `shared/schema.ts` - Shared types, personas (brand-specific + career + clevel), metrics definitions
- `client/src/hooks/use-typewriter.ts` - Custom hook for character-by-character typewriter animation
- `client/src/pages/dashboard.tsx` - Main dashboard page with brand state management, chain reaction logic
- `client/src/components/mode-switcher.tsx` - Brand/Career/C-Level mode toggle
- `client/src/components/brand-selector.tsx` - BlackYak/KleanNara brand selector (brand mode only)
- `client/src/components/persona-selector.tsx` - Dynamic persona dropdown (filtered by mode + brand)
- `client/src/components/chat-panel.tsx` - Chat interface (AI-vs-AI simulation controls)
- `client/src/components/evaluation-dashboard.tsx` - Evaluation metrics panel
- `client/src/components/history-sidebar.tsx` - Conversation history sidebar with session list/delete
- `server/db.ts` - Drizzle ORM database connection
- `server/storage.ts` - Database storage layer (session CRUD operations)
- `server/routes.ts` - API endpoints (/api/chat/turn, /api/evaluate/session, /api/sessions/*)
- `server/agents/client-agent.ts` - Client AI agent (OpenAI persona simulation, brand-aware)
- `server/agents/brand-agent.ts` - Brand Atlas agent (BlackYak + KleanNara, both OpenAI + knowledge base)
- `server/agents/career-agent.ts` - Career Atlas agent (OpenAI + RAG)
- `server/agents/clevel-agent.ts` - C-Level Atlas agent (OpenAI + static markdown RAG knowledge)
- `server/agents/evaluator.ts` - Mode/brand-aware evaluation logic
- `server/rag/retriever.ts` - TF-IDF RAG retriever for K-JOBS counseling cases
- `server/rag/kjobs_cases.jsonl` - 160 counseling case documents
- `server/data/` - Directory for brand-specific knowledge base files

## API Endpoints
- `POST /api/chat/turn` - Send conversation history with mode/brand, get AI client + atlas response pair
- `POST /api/evaluate/session` - Evaluate conversation with mode/brand-specific metrics
- `GET /api/sessions` - List all saved sessions (newest first, max 100)
- `GET /api/sessions/:id` - Get a specific session with messages + evaluation
- `POST /api/sessions` - Create a new session (validated with createSessionSchema)
- `PATCH /api/sessions/:id/messages` - Update session messages (auto-save)
- `PATCH /api/sessions/:id/evaluation` - Save evaluation result to session
- `DELETE /api/sessions/:id` - Delete a session

## Conversation History Persistence
- Sessions auto-save on first greeting (creates session) and after each turn (appends messages)
- Fire-and-forget pattern: save calls don't block the chat UX
- History sidebar ("대화 이력" button) shows saved sessions with mode/brand badges, turn count, timestamps
- Clicking a session loads messages + evaluation into the chat panel (read-only view mode)
- "새 상담 시작" button exits view mode and starts fresh

## Self-Evolving AI Pipeline (Persistent Memory)
Two-phase system ensuring Atlas agents improve across sessions:

### Phase 1: Dynamic Lessons Learned (Short-term)
- Evaluator generates actionable insights via OpenAI and saves to `server/data/lessons_learned.json`
- Lessons are mode/brand-specific (brand.blackyak, brand.kleannara, career, clevel)
- Latest 3 lessons are injected into agent system prompts before each response
- Managed by `server/memory/lessons-store.ts` with async locking and size limits (max 50 per category)

### Phase 2: RAG Knowledge Base Auto-Expansion (Long-term)
- After evaluation, if new product facts or defense logic detected, triggers OpenAI-powered extraction
- New knowledge appended to brand markdown files under `## [Auto-Learned Knowledge]` section
- Includes deduplication, size limits (max 30 entries), and date-stamped entries
- Managed by `server/memory/knowledge-extractor.ts`

### Key Files
- `server/memory/lessons-store.ts` - Lesson CRUD, prompt injection builder
- `server/memory/knowledge-extractor.ts` - OpenAI knowledge extraction + markdown append
- `server/agents/evaluator.ts` - AI-powered evaluation with insight generation (with rule-based fallback)
- `server/data/lessons_learned.json` - Persistent lesson storage
- `server/test_integration_loop.ts` - Integration test script (`npx tsx server/test_integration_loop.ts`)

## Career Personas (Enhanced with 6-Domain Profiling)
Each persona includes: 6-domain profiling (취업목표/직무수행능력/주변상황/구직태도/구직기술/직업기초능력), irrational thought patterns, resistance/change patterns, and test questions for the counselor.
- career-1: 28세 은둔형 청년 (3년 구직단절, 비자발적 내방, 과잉일반화/독심술적사고)
- career-2: 38세 경력보유 여성 (5년 경력단절, 흑백논리/재앙화, 풀타임vs시간제 갈등)
- career-3: 57세 신중년 구직자 (30년 생산관리 후 명예퇴직, 취업눈높이 괴리, IT역량 부족)
- career-4: 26세 스펙형 취준생 (면접공포 3개월 지원중단, 완벽주의/과잉일반화)
- career-5: 23세 진로미결정 대학생 (전공vs관심분야 갈등, 부모 공무원 압박, 결정회피)

## BlackYak Brand Personas
- blackyak-1: 고프코어룩 트렌드 패션 구매자
- blackyak-2: 겨울 워크샵 단체복 100벌 문의
- blackyak-3: 아크테릭스와 고민 중인 하이엔드 고객
- blackyak-4: 친환경 소재를 따지는 에코슈머

## KleanNara Brand Personas
- kleannara-1: 보솜이 기저귀 발진에 민감한 초보 엄마
- kleannara-2: 사옥 화장실용 B2B 대량 구매 담당자
- kleannara-3: 생분해/무표백 친환경 화장지 에코슈머
- kleannara-4: 순수한면 생리대 성분 깐깐한 소비자

## C-Level Atlas (정무감각 아틀라스)
- **Agent**: `server/agents/clevel-agent.ts` — System prompt from `server/data/kleannara_ceo_system_prompt.md` + RAG knowledge from `server/data/kleannara_rag_knowledge.md` (12 sections, 317 lines)
- **3-Step Report Flow**: Intake (질문 수렴) → Report (팩트 기반 보고) → Insight (시사점 및 후속 제안)
- **4 Response Principles**: Hallucination prevention, financial caution, balanced CEO report tone, alternative proposal with every challenge
- **4 CEO Personas** (AI CEO scenarios testing the agent):
  - clevel-1: 전략적 큰그림 질문 + 재무 예측 함정 (할루시네이션 유도)
  - clevel-2: 노사 구조조정 압박 + AI 인력 감축 시나리오 (위기관리)
  - clevel-3: ESG vs 수익성 딜레마 (균형 잡힌 전략 조언)
  - clevel-4: 정부정책 수익성 연계 (100원 생리대, 담합 조사)
- **4 Evaluation Metrics**: 데이터 기반 객관성, 리스크 통제력, 전략적 대안 제시, C-Level 톤앤매너

## Running
- `npm run dev` starts Express backend + Vite frontend on port 5000
