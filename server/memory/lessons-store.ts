import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import type { AgentMode, BrandType } from "../../shared/schema";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LESSONS_PATH = path.join(__dirname, "..", "data", "lessons_learned.json");
const MAX_LESSONS_PER_CATEGORY = 50;

let writeLock = false;
async function acquireLock(): Promise<void> {
  while (writeLock) {
    await new Promise(r => setTimeout(r, 50));
  }
  writeLock = true;
}
function releaseLock(): void {
  writeLock = false;
}

export interface LessonEntry {
  timestamp: string;
  personaId: string;
  overallScore: number;
  insight: string;
}

interface LessonsData {
  brand: {
    blackyak: LessonEntry[];
    kleannara: LessonEntry[];
    kaim: LessonEntry[];
  };
  career: LessonEntry[];
  clevel: LessonEntry[];
}

function readLessons(): LessonsData {
  try {
    if (fs.existsSync(LESSONS_PATH)) {
      const raw = fs.readFileSync(LESSONS_PATH, "utf-8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("[LessonsStore] Failed to read lessons_learned.json:", err);
  }
  return { brand: { blackyak: [], kleannara: [], kaim: [] }, career: [], clevel: [] };
}

function writeLessons(data: LessonsData): void {
  try {
    fs.writeFileSync(LESSONS_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("[LessonsStore] Failed to write lessons_learned.json:", err);
  }
}

export async function addLesson(
  mode: AgentMode,
  brand: BrandType | undefined,
  entry: LessonEntry,
): Promise<void> {
  await acquireLock();
  try {
    const data = readLessons();

    if (mode === "brand") {
      const key = brand === "kaim" ? "kaim" : brand === "kleannara" ? "kleannara" : "blackyak";
      if (!data.brand[key]) data.brand[key] = [];
      data.brand[key].push(entry);
      if (data.brand[key].length > MAX_LESSONS_PER_CATEGORY) {
        data.brand[key] = data.brand[key].slice(-MAX_LESSONS_PER_CATEGORY);
      }
    } else if (mode === "clevel") {
      if (!data.clevel) data.clevel = [];
      data.clevel.push(entry);
      if (data.clevel.length > MAX_LESSONS_PER_CATEGORY) {
        data.clevel = data.clevel.slice(-MAX_LESSONS_PER_CATEGORY);
      }
    } else {
      data.career.push(entry);
      if (data.career.length > MAX_LESSONS_PER_CATEGORY) {
        data.career = data.career.slice(-MAX_LESSONS_PER_CATEGORY);
      }
    }

    writeLessons(data);
    console.log(`[LessonsStore] Saved lesson for ${mode}${brand ? `/${brand}` : ""}: "${entry.insight.substring(0, 60)}..."`);
  } finally {
    releaseLock();
  }
}

export function getLatestLessons(
  mode: AgentMode,
  brand?: BrandType,
  count: number = 3,
): LessonEntry[] {
  const data = readLessons();

  let lessons: LessonEntry[];
  if (mode === "brand") {
    const key = brand === "kaim" ? "kaim" : brand === "kleannara" ? "kleannara" : "blackyak";
    lessons = data.brand[key] || [];
  } else if (mode === "clevel") {
    lessons = data.clevel || [];
  } else {
    lessons = data.career;
  }

  return lessons.slice(-count);
}

export function buildLessonsPromptBlock(
  mode: AgentMode,
  brand?: BrandType,
): string {
  const lessons = getLatestLessons(mode, brand, 3);
  if (lessons.length === 0) return "";

  const insights = lessons.map((l) => l.insight).join("\n");
  return `\n\n이전 상담 평가에서 지적된 자가 교정 사항입니다. 이번 대화에서 반드시 반영하세요.\n${insights}`;
}
