import OpenAI from "openai";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import type { AgentMode, BrandType } from "../../shared/schema";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

interface ExtractionResult {
  hasNewKnowledge: boolean;
  knowledgeEntries: string[];
}

export async function extractAndAppendKnowledge(
  mode: AgentMode,
  brand: BrandType | undefined,
  conversationHistory: { role: string; content: string }[],
  improvements: string[],
): Promise<ExtractionResult> {
  if (mode !== "brand" || !brand) {
    return { hasNewKnowledge: false, knowledgeEntries: [] };
  }

  const conversationText = conversationHistory
    .map((m) => `[${m.role}]: ${m.content}`)
    .join("\n");

  const improvementText = improvements.join("\n- ");

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `당신은 브랜드 지식 큐레이터입니다. 아래 상담 대화와 평가 피드백을 분석하여, 브랜드 지식베이스에 추가할 가치가 있는 새로운 팩트를 추출하세요.

추출 기준:
1. 대화 중 언급된 새로운 제품 정보, 기능, 스펙 (기존 지식에 없을 수 있는 것)
2. 고객 반론에 대한 효과적인 방어 논리
3. 경쟁사 비교 시 유용한 차별화 포인트
4. 고객 불만 해소에 효과적이었던 대응 패턴

출력 형식 (JSON):
{
  "hasNewKnowledge": true/false,
  "entries": ["추가할 지식 1", "추가할 지식 2"]
}

없으면 hasNewKnowledge: false, entries: [] 를 반환하세요.
반드시 JSON만 출력하세요.`,
        },
        {
          role: "user",
          content: `[상담 대화]\n${conversationText}\n\n[평가 개선사항]\n- ${improvementText}`,
        },
      ],
      max_completion_tokens: 1024,
    });

    const content = response.choices[0]?.message?.content?.trim();
    if (!content) return { hasNewKnowledge: false, knowledgeEntries: [] };

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return { hasNewKnowledge: false, knowledgeEntries: [] };

    const parsed = JSON.parse(jsonMatch[0]);
    if (!parsed.hasNewKnowledge || !Array.isArray(parsed.entries) || parsed.entries.length === 0) {
      return { hasNewKnowledge: false, knowledgeEntries: [] };
    }

    appendToKnowledgeBase(brand, parsed.entries);
    return { hasNewKnowledge: true, knowledgeEntries: parsed.entries };
  } catch (err) {
    console.error("[KnowledgeExtractor] Extraction failed:", err);
    return { hasNewKnowledge: false, knowledgeEntries: [] };
  }
}

const MAX_AUTO_LEARNED_ENTRIES = 30;

function appendToKnowledgeBase(brand: BrandType, entries: string[]): void {
  const filename = `${brand}_knowledge.md`;
  const filePath = path.join(__dirname, "..", "data", filename);

  try {
    let content = "";
    if (fs.existsSync(filePath)) {
      content = fs.readFileSync(filePath, "utf-8");
    }

    const autoLearnedHeader = "## [Auto-Learned Knowledge]";
    const now = new Date().toISOString().split("T")[0];

    let existingEntries: string[] = [];
    if (content.includes(autoLearnedHeader)) {
      const autoSection = content.split(autoLearnedHeader)[1] || "";
      existingEntries = autoSection.trim().split("\n").filter(l => l.startsWith("- ["));
    }

    const dedupedEntries = entries.filter((entry) => {
      const normalized = entry.toLowerCase().trim();
      return !existingEntries.some((existing) => {
        const existingText = existing.replace(/^- \[\d{4}-\d{2}-\d{2}\] /, "").toLowerCase().trim();
        return existingText === normalized || existingText.includes(normalized) || normalized.includes(existingText);
      });
    });

    if (dedupedEntries.length === 0) {
      console.log(`[KnowledgeExtractor] All entries already exist in ${filename}, skipping`);
      return;
    }

    const newEntries = dedupedEntries.map((e) => `- [${now}] ${e}`).join("\n");
    const allEntries = [...existingEntries, ...dedupedEntries.map(e => `- [${now}] ${e}`)];

    if (content.includes(autoLearnedHeader)) {
      const baseContent = content.split(autoLearnedHeader)[0];
      const trimmedEntries = allEntries.slice(-MAX_AUTO_LEARNED_ENTRIES);
      content = baseContent + autoLearnedHeader + "\n" + trimmedEntries.join("\n");
    } else {
      content = content + `\n\n${autoLearnedHeader}\n${newEntries}`;
    }

    fs.writeFileSync(filePath, content, "utf-8");
    console.log(`[KnowledgeExtractor] Appended ${dedupedEntries.length} new entries to ${filename} (${allEntries.length} total)`);
  } catch (err) {
    console.error(`[KnowledgeExtractor] Failed to append to ${filename}:`, err);
  }
}
