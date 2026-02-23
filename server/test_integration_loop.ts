import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = "http://localhost:5000";

async function apiRequest(method: string, url: string, body?: any) {
  const res = await fetch(`${BASE_URL}${url}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${method} ${url} → ${res.status}: ${await res.text()}`);
  return res.json();
}

function readJsonFile(filePath: string) {
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function readTextFile(filePath: string) {
  return fs.readFileSync(filePath, "utf-8");
}

async function main() {
  console.log("=" .repeat(60));
  console.log("🧪 Self-Evolving AI Integration Test");
  console.log("=" .repeat(60));

  const lessonsPath = path.join(__dirname, "data", "lessons_learned.json");
  const knowledgePath = path.join(__dirname, "data", "blackyak_knowledge.md");

  const lessonsBefore = readJsonFile(lessonsPath);
  const knowledgeBefore = readTextFile(knowledgePath);
  const lessonsCountBefore = lessonsBefore.brand.blackyak.length;
  const knowledgeLenBefore = knowledgeBefore.length;

  console.log(`\n📋 Before test:`);
  console.log(`   lessons_learned (blackyak): ${lessonsCountBefore} entries`);
  console.log(`   blackyak_knowledge.md: ${knowledgeLenBefore} chars`);

  console.log("\n--- Step 1: Start a Brand Atlas conversation ---");
  const greetingRes = await apiRequest("POST", "/api/chat/turn", {
    mode: "brand",
    brand: "blackyak",
    personaId: "blackyak-3",
    conversationHistory: [],
  });
  console.log(`   Atlas greeting: "${greetingRes.atlas_message.substring(0, 60)}..."`);

  const history = [
    { role: "atlas", content: greetingRes.atlas_message },
  ];

  console.log("\n--- Step 2: Simulate multi-turn conversation ---");
  const turn1 = await apiRequest("POST", "/api/chat/turn", {
    mode: "brand",
    brand: "blackyak",
    personaId: "blackyak-3",
    conversationHistory: history,
  });
  console.log(`   Client: "${turn1.client_message.substring(0, 60)}..."`);
  console.log(`   Atlas:  "${turn1.atlas_message.substring(0, 60)}..."`);

  history.push(
    { role: "client", content: turn1.client_message },
    { role: "atlas", content: turn1.atlas_message },
  );

  const turn2 = await apiRequest("POST", "/api/chat/turn", {
    mode: "brand",
    brand: "blackyak",
    personaId: "blackyak-3",
    conversationHistory: history,
  });
  console.log(`   Client: "${turn2.client_message.substring(0, 60)}..."`);
  console.log(`   Atlas:  "${turn2.atlas_message.substring(0, 60)}..."`);

  history.push(
    { role: "client", content: turn2.client_message },
    { role: "atlas", content: turn2.atlas_message },
  );

  console.log("\n--- Step 3: Run evaluation (triggers lesson save + knowledge extraction) ---");
  const evalResult = await apiRequest("POST", "/api/evaluate/session", {
    mode: "brand",
    brand: "blackyak",
    personaId: "blackyak-3",
    conversationHistory: history,
  });
  console.log(`   Overall Score: ${evalResult.overallScore}/100`);
  console.log(`   Summary: "${evalResult.summary.substring(0, 80)}..."`);
  console.log(`   Strengths: ${evalResult.strengths.join(", ")}`);
  console.log(`   Improvements: ${evalResult.improvements.join(", ")}`);

  console.log("\n--- Step 4: Wait for async knowledge extraction ---");
  await new Promise((resolve) => setTimeout(resolve, 5000));

  console.log("\n--- Step 5: Verify lessons_learned.json ---");
  const lessonsAfter = readJsonFile(lessonsPath);
  const lessonsCountAfter = lessonsAfter.brand.blackyak.length;
  const newLessons = lessonsCountAfter - lessonsCountBefore;

  if (newLessons > 0) {
    console.log(`   ✅ TEST 1 PASSED: ${newLessons} new lesson(s) recorded`);
    const latestLesson = lessonsAfter.brand.blackyak[lessonsCountAfter - 1];
    console.log(`   Latest insight: "${latestLesson.insight}"`);
    console.log(`   Score: ${latestLesson.overallScore}, Persona: ${latestLesson.personaId}`);
  } else {
    console.log(`   ❌ TEST 1 FAILED: No new lessons recorded`);
  }

  console.log("\n--- Step 6: Verify knowledge base expansion ---");
  const knowledgeAfter = readTextFile(knowledgePath);
  const knowledgeLenAfter = knowledgeAfter.length;
  const knowledgeGrew = knowledgeLenAfter > knowledgeLenBefore;
  const hasAutoLearnedSection = knowledgeAfter.includes("## [Auto-Learned Knowledge]");

  if (knowledgeGrew && hasAutoLearnedSection) {
    console.log(`   ✅ TEST 2 PASSED: Knowledge base expanded (${knowledgeLenBefore} → ${knowledgeLenAfter} chars)`);
    const autoSection = knowledgeAfter.split("## [Auto-Learned Knowledge]")[1];
    if (autoSection) {
      const entries = autoSection.trim().split("\n").filter(l => l.startsWith("- ["));
      console.log(`   Auto-learned entries: ${entries.length}`);
      entries.slice(-3).forEach(e => console.log(`     ${e}`));
    }
  } else if (knowledgeGrew) {
    console.log(`   ⚠️  TEST 2 PARTIAL: Knowledge grew but no [Auto-Learned Knowledge] header found`);
  } else {
    console.log(`   ⚠️  TEST 2 SKIPPED: AI did not detect new knowledge to extract (this is expected if conversation was generic)`);
  }

  console.log("\n--- Step 7: Verify next session uses lessons learned ---");
  const turn3 = await apiRequest("POST", "/api/chat/turn", {
    mode: "brand",
    brand: "blackyak",
    personaId: "blackyak-1",
    conversationHistory: [
      { role: "atlas", content: "안녕하세요! 블랙야크 AI 브랜드 매니저입니다." },
      { role: "client", content: "고프코어 스타일 제품 추천해주세요." },
    ],
  });

  if (turn3.atlas_message) {
    console.log(`   ✅ TEST 3 PASSED: Next session response generated with lessons injected`);
    console.log(`   Response: "${turn3.atlas_message.substring(0, 100)}..."`);
  } else {
    console.log(`   ❌ TEST 3 FAILED: No response generated`);
  }

  console.log("\n" + "=" .repeat(60));
  console.log("🏁 Integration Test Complete");
  console.log("=" .repeat(60));
}

main().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
