# Atlas Simulator - AI Agent Testing Dashboard

## Overview
The Atlas Simulator is a unified platform designed to test and evaluate four distinct AI agents: Brand Atlas (multi-brand sales/CS), Career Atlas (career/psychological counseling with RAG), C-Level Atlas (CEO consulting with RAG and specific response principles), and Conference Atlas (AI 리더십 과정 안내 도우미 for 환경재단/매일경제). The platform supports both AI-vs-AI automatic simulations and direct user interaction, with comprehensive evaluation metrics for each mode. Its core purpose is to provide a robust environment for developing, refining, and measuring the performance of these specialized AI agents.

## User Preferences
Not specified.

## System Architecture
The Atlas Simulator utilizes a **React + Vite + TailwindCSS + Shadcn UI** frontend for a modern, responsive user experience. The backend is powered by **Express.js**, handling agent routing and API interactions. **OpenAI's gpt-4o-mini** (128K context) is the core AI engine for most agents and evaluators. The **Namyeongdong agent** uses **OpenAI gpt-4.1-mini** (migrated from Anthropic Claude Sonnet 4.5 for faster response times). The **Samsung IR agent** uses **gpt-4.1**, the **Client agent** uses **gpt-4.1-mini**, and the **General Chat** uses **gpt-5.1**.

**Key Architectural Decisions:**
- **RAG Pipeline**: A TF-IDF based retrieval-augmented generation (RAG) system is implemented, utilizing 235 documents for the Career Atlas and static markdown files for Brand and C-Level Atlas agents.
- **Conversation Management**: A sliding window approach trims conversation history to the last 10 messages (5 turns) to optimize token usage while ensuring full knowledge base injection.
- **Database**: PostgreSQL (Neon-backed) with Drizzle ORM is used for persistent storage of conversation history and session data.
- **UI/UX**:
    - **Animations**: Typewriter effect for initial greetings (8ms/3-char chunks, click-to-skip) and fade-in animations for subsequent messages enhance user engagement.
    - **Voice Integration**: ElevenLabs TTS provides role-based voice separation (e.g., Atlas, Client, CEO) for an immersive audio experience. Server-side STT via OpenAI `gpt-4o-mini-transcribe` (fallback: `whisper-1`) replaces browser-based webkitSpeechRecognition — frontend records via MediaRecorder API (`useAudioRecorder` hook in `client/src/hooks/use-audio-recorder.ts`), sends audio blob to `/api/stt` endpoint (`server/routes.ts`), which uses multer + OpenAI transcription. iOS Safari audio fixes: all audio cleanup uses `audio.pause(); audio.currentTime=0; audio.src=SILENT_WAV` pattern (never `removeAttribute("src"); audio.load()`) to preserve Autoplay Trust Token. Mic stream tracks are fully released after recording stops.
    - **Multi-Brand Support**: A brand selector dynamically adjusts agent personas and knowledge bases for Brand Atlas.
- **Agent Design**:
    - **Brand Atlas**: Supports BlackYak and KleanNara with brand-specific knowledge bases.
    - **Career Atlas**: Integrates RAG with 6-domain profiling and psychological patterns for nuanced counseling.
    - **C-Level Atlas**: Features a 3-step report flow (Intake → Report → Insight) and adheres to 5 core response principles (hallucination prevention, financial caution, balanced tone, alternative proposals, PESTEL strategic framework). System prompt v2.4 includes `{{current_date}}` variable injection, 시나리오별 오프닝 가이드 (Mission 2/3 with 원칙3 예외), 멀티턴 컨텍스트 관리, 고객 유형별 분기, 금지 표현 리스트. RAG v1.4 has 13 sections including PESTEL 거시환경 분석 (섹션13-A: AI 전환 전략, 섹션13-B: 정부정책 대응).
    - **경영진 인사이트 대시보드**: C-Level mode uses a 두괄식 2-block strategic report (전략 참모의 핵심 브리핑 as hero card at top, 부서별 즉각 실행안 grid below) instead of score-based evaluation. No emoji/icons/English — pure Korean typography. Briefing is conclusion-first natural prose (3-4 sentences) for direct TTS readout. TTS only reads the briefing block, not department actions. Includes 복사, 출력, 브리핑 듣기 buttons. Waveform animation during audio playback with 중지 button.
    - **프리미엄 라이트 테마**: C-Level mode uses a "Premium Light" theme (`.exec-theme` class) with warm gray background (#F8F9FA), white headers with subtle drop-shadow, deep navy (215 50% 23%) as primary text/button color, muted gold (38 50% 42%) as subtle accent for section labels and numbering. White cards with soft shadows and 14px border-radius. Body text uses 16px/1.75 line-height for CEO readability. All CSS driven by `--exec-*` variables in `index.css`.
    - **다중 음성 연동**: C-Level mode uses 3 separate ElevenLabs voices: CEO=Charlotte (clevel-ceo), 참모=Josh (clevel-atlas), 분석가=Alice (analyst). Auto-briefing plays analyst voice on evaluation complete (always, regardless of voice mode toggle).
    - **마이크 에코 방지**: When evaluation starts or TTS audio plays, microphone input is force-disabled via `micDisabled` prop. After evaluation completes, mic stays disabled until user clicks "새로운 상담 시작" to reset the session.
    - **마크다운 클렌징**: `client/src/lib/text-cleaner.ts` provides `cleanMarkdown()` that strips `**`, `#`, backticks, etc. Applied both to chat bubble display and server-side TTS route (`/api/tts`) before synthesis.
    - **다이내믹 프롬프트**: Each C-Level persona has a `prompts[]` array (3 questions per scenario). On persona selection, `Math.random()` picks one and auto-fills the chat input. CEO tester system prompts include `[대화 변주 지침]` for varied follow-up questioning angles.
    - **프롬프트/RAG 에디터**: C-Level LLM AI mode (chatMode=auto) shows System Prompt and RAG Knowledge accordions with pencil edit icons. System prompt opens section-based text editor modal. RAG knowledge opens a document library modal with file card grid (3-col), search bar, and click-to-open editing. Real RAG sections (from `kleannara_rag_knowledge.md`) are editable; decorative cards (18 additional files) add visual depth for demo purposes. PUT `/api/agent-context` saves changes and clears server-side cache.
- **Self-Evolving AI (Persistent Memory)**:
    - **Dynamic Lessons Learned**: An evaluator AI generates mode/brand-specific insights saved to `lessons_learned.json`. The latest 3 lessons are dynamically injected into agent system prompts to facilitate short-term learning.
    - **RAG Knowledge Base Auto-Expansion**: Post-evaluation, new product facts or defense logic are extracted by OpenAI and appended to brand markdown knowledge bases, ensuring long-term knowledge growth.

## External Dependencies
- **OpenAI API**: Used for all AI agent interactions (gpt-4o-mini).
- **ElevenLabs API**: Integrated for Text-to-Speech (TTS) capabilities (`eleven_multilingual_v2` model).
- **PostgreSQL (Neon)**: Cloud-hosted database for data persistence.
- **Drizzle ORM**: Used for database interactions.
- **Browser SpeechRecognition API**: For Speech-to-Text functionality (`window.SpeechRecognition` / `webkitSpeechRecognition`).

## TTS Architecture
- **Streaming TTS**: Uses ElevenLabs streaming endpoint (`/v1/text-to-speech/{voice_id}/stream`) with `optimize_streaming_latency: 2` for faster time-to-first-byte.
- **Sentence Pipelining**: Long texts are split into sentences (~120 char chunks). The first sentence is fetched and played immediately while remaining sentences are fetched sequentially in the background. This dramatically reduces perceived latency for long responses.
- **Server route**: `/api/tts/stream` pipes ElevenLabs stream chunks directly to client. Original `/api/tts` (non-streaming) kept as fallback.
- **Voice IDs**: Atlas=Rachel(`21m00Tcm4TlvDq8ikWAM`), Client=Drew(`29vD33N1CtxCmqQRPOHJ`), CLevelCEO=`uyVNoMrnUku1dZyVEXwD`, CLevelAtlas=Hyuk(`ZJCNdZEjYwkOElxugmW2`), Analyst=Alice(`Xb7hH8MSUJpSbSDYk0k2`), ConferenceAtlas=Hyuk(`ZJCNdZEjYwkOElxugmW2`), ConferenceClient=Charlotte(`XB0fDUnXU5powFXDhCwa`)

## Chat Modes
- **ChatMode**: `"auto" | "manual"` — demo mode removed, all interactions use live LLM API + RAG
- **Dynamic Greetings**: First-turn greetings are generated by calling the actual agent (Brand/Career/C-Level) via OpenAI, with fallback strings if LLM fails. Conference Atlas uses a fixed greeting (not dynamic).
- **Multi-Agent Tabs**: All 6 Atlas modes (Brand, Career, C-Level, Conference, Samsung-IR, Namyeongdong) are visible and selectable in the mode switcher

## Conference Atlas (4th Agent)
- **Purpose**: AI 리더십 과정 안내 도우미 for 환경재단/매일경제 제1기 AI 리더십 과정
- **Agent**: `server/agents/conference-agent.ts` — modeled after clevel-agent.ts, injects `{{current_date}}`, uses RAG from `server/data/ai_leadership_rag_knowledge.md` (v1.4) and system prompt from `server/data/ai_leadership_system_prompt.md` (v1.5)
- **System Prompt v1.5**: Intent-based card triggering (replaces v1.4 keyword lists). LLM determines card from user intent + anchor keywords. Primary card `[CARD:x]` + `[SUGGEST:label:cardId]` chip buttons. TTS cleaning strips both `[CARD:...]` and `[SUGGEST:...]` tags.
- **RAG v1.4**: CARD_META uses `card_trigger_intent` + `card_trigger_anchor` fields instead of keyword-only `card_trigger`.
- **Suggest Chips**: `parseCardTag()` in dashboard.tsx extracts `SuggestChip[]` from `[SUGGEST:label:cardId]` tags. Chips stored in `SimMessage.suggestChips`, rendered in chat-panel.tsx as green-bordered rounded buttons. Click triggers `onSelectCard → setActiveSection` (mapped via `CARD_TO_SECTION`).
- **Personas**: 3 conference personas (커리큘럼 수강생, 항저우 워크숍 관심자, 외부 문의자)
- **Metrics**: 정보의 정확성, 품격 있는 응답, 과정 가치 전달
- **TTS Voices**: conference-atlas=Hyuk(`ZJCNdZEjYwkOElxugmW2`), conference-client=Charlotte(`XB0fDUnXU5powFXDhCwa`)
- **Agent Context Editor**: Conference mode supports system prompt and RAG knowledge editing (same as C-Level)
- **Logo**: `attached_assets/image_1773022828406.png`
- **v2.0 Section-Based UI**: Replaced 8 DynamicViewer card components with 8 full-page HTML section components (`client/src/components/sections/`) rendered in `MainView` (`client/src/components/main-view.tsx`) with crossfade `.section-slide` transitions. NavBar (`client/src/components/nav-bar.tsx`) provides direct navigation between sections. `CARD_TO_SECTION` mapping in `main-view.tsx` translates `[CARD:card_xxx]` tags to section IDs (card_main→hero, card_overview→overview, etc.). State uses `activeSection` instead of `activeCard`. Old `dynamic-viewer.tsx` and card components in `client/src/components/cards/` are retained as dead code (not imported). All section CSS is `.site-section`-scoped in `index.css` with Noto Sans KR + Space Grotesk fonts.
- **Phase 0 Landing Screen**: `LandingScreen` (`client/src/components/landing-screen.tsx`) shows K-GREEN Foundation background image (`kgreen_background_1773116986708.png`) with "AI 리더십 1기 START ∨" button. Two entry paths (center button, bottom-right chat button) both trigger `handleEnter()` → crossfade (0.6s) from landing to MainView hero section → chat popup auto-opens after 800ms. `entered` state in dashboard controls layer visibility. Reset on mode switch via `resetState()`.

## Namyeongdong (남영동·서울역·용산 맛집 가이드 / AI단길)
- **Purpose**: 남영동 및 주변 5권역(남영역, 서울역, 숙대입구, 남산/후암동, 용산역) 맛집·카페 검색 AI 챗봇
- **Agent**: `server/agents/namyeongdong-agent.ts` — Anthropic `claude-sonnet-4-5` (Replit AI Integrations), Tool Use multi-round (max 3 rounds)
- **System Prompt v1.1**: `server/data/namyeongdong_system_prompt.md` — 5권역 좌표 기반 검색, 음성 최적화, 3단계 대화 플로우
- **RAG Knowledge v1.1**: `server/data/namyeongdong_rag_knowledge.md` — 지역 정보, 음식 카테고리, 상황별 추천, FAQ
- **Tool**: `search_restaurants` in `server/tools/namyeongdong-tools.ts` — Kakao Local API, Claude가 권역별 x/y 좌표 선택 (남영역 기본값 126.9718/37.5413), default radius 1000m, auto FD6/CE7 category
- **Tool Definition**: `server/data/namyeongdong_tools_definition.json` — x/y 파라미터에 5권역 좌표 가이드 포함
- **API Keys**: `KAKAO_REST_API_KEY` (server-side search)
- **Map**: Client-side `srcdoc` iframe with Leaflet+OpenStreetMap (no server endpoint), orange numbered markers with tooltips
- **UI Theme**: Warm orange gradient (`#FF7043` → `#FF9A76`), mobile-first design matching Samsung IR format
- **Mobile View**: Phone frame with orange header, MapPin location info, food-themed quick questions (점심/카페/맛집/회식), bottom nav (홈/AI챗/맛집/카페)
- **Markers**: `MapMarker[]` returned with search results, displayed as `KakaoMapEmbed` (Leaflet map) + `RestaurantMarkerList` cards
- **Default Mode**: App defaults to `namyeongdong` mode on load
- **Logo**: `attached_assets/image_1776052740303.png` (AI단길 bear logo)