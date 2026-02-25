import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface CaseDocument {
  caseId: number | string;
  title: string;
  age: number | null;
  gender: string;
  branch: string;
  participationType: string;
  pageContent: string;
  category: string;
  subcategory: string;
  stage: string;
  metadata: {
    case_id: number | string;
    age: number | null;
    gender: string;
    branch: string;
    participation_type: string;
    category: string;
    subcategory: string;
  };
}

interface RawChunk {
  chunk_id: string;
  category: string;
  subcategory: string;
  stage: string;
  title: string;
  content: string;
  metadata?: {
    source?: string;
    case_id?: number;
    age_group?: string;
    gender?: string;
    participation_type?: string;
    barrier_categories?: string[];
    branch?: string;
    [key: string]: unknown;
  };
}

interface LegacyRawCase {
  case_id: number;
  title?: string;
  age?: number;
  gender?: string;
  branch?: string;
  participation_type?: string;
  barriers?: string[] | string;
  background?: string;
  complaints?: string[] | string;
  interventions?: string[] | string;
  eval_strengths?: string[] | string;
  [key: string]: unknown;
}

function normalizeField(field: string[] | string | undefined): string {
  if (!field) return "";
  if (Array.isArray(field)) return field.join(" ");
  return String(field);
}

function buildLegacyPageContent(raw: LegacyRawCase): string {
  const parts: string[] = [];
  const barriers = normalizeField(raw.barriers);
  if (barriers) parts.push(`[취업장애요인] ${barriers}`);
  const background = normalizeField(raw.background);
  if (background) parts.push(`[상담배경] ${background}`);
  const complaints = normalizeField(raw.complaints);
  if (complaints) parts.push(`[호소문제] ${complaints}`);
  const interventions = normalizeField(raw.interventions);
  if (interventions) parts.push(`[상담개입] ${interventions}`);
  const evalStrengths = normalizeField(raw.eval_strengths);
  if (evalStrengths) parts.push(`[잘된점] ${evalStrengths}`);
  return parts.join("\n");
}

function parseAgeFromGroup(ageGroup?: string): number | null {
  if (!ageGroup) return null;
  const match = ageGroup.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s가-힣]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

interface DocVector {
  terms: string[];
  weights: number[];
}

let documents: CaseDocument[] = [];
let idfLookup: Record<string, number> = {};
let docVectors: DocVector[] = [];

function computeTfIdf(): void {
  const N = documents.length;
  const df: Record<string, number> = {};
  const allDocTf: Record<string, number>[] = [];

  for (const doc of documents) {
    const tokens = tokenize(doc.pageContent);
    const tf: Record<string, number> = {};
    for (const t of tokens) {
      tf[t] = (tf[t] || 0) + 1;
    }
    allDocTf.push(tf);

    const seen: Record<string, boolean> = {};
    for (const t of tokens) {
      if (!seen[t]) {
        df[t] = (df[t] || 0) + 1;
        seen[t] = true;
      }
    }
  }

  idfLookup = {};
  for (const term of Object.keys(df)) {
    idfLookup[term] = Math.log((N + 1) / (df[term] + 1)) + 1;
  }

  docVectors = allDocTf.map((tf) => {
    const terms: string[] = [];
    const weights: number[] = [];
    for (const term of Object.keys(tf)) {
      const idf = idfLookup[term] || 1;
      terms.push(term);
      weights.push(tf[term] * idf);
    }
    return { terms, weights };
  });
}

function cosineSimilarity(queryVec: DocVector, docVec: DocVector): number {
  const docMap: Record<string, number> = {};
  for (let i = 0; i < docVec.terms.length; i++) {
    docMap[docVec.terms[i]] = docVec.weights[i];
  }

  let dot = 0;
  let normQ = 0;
  let normD = 0;

  for (let i = 0; i < queryVec.terms.length; i++) {
    const qw = queryVec.weights[i];
    const dw = docMap[queryVec.terms[i]] || 0;
    dot += qw * dw;
    normQ += qw * qw;
  }

  for (let i = 0; i < docVec.weights.length; i++) {
    normD += docVec.weights[i] * docVec.weights[i];
  }

  if (normQ === 0 || normD === 0) return 0;
  return dot / (Math.sqrt(normQ) * Math.sqrt(normD));
}

function loadNewFormat(jsonlPath: string): void {
  const rawData = fs.readFileSync(jsonlPath, "utf-8");
  const lines = rawData.trim().split("\n");

  for (const line of lines) {
    try {
      const raw: RawChunk = JSON.parse(line);
      const content = raw.content?.trim();
      if (!content) continue;

      const meta = raw.metadata || {};
      documents.push({
        caseId: meta.case_id ?? raw.chunk_id,
        title: raw.title || "",
        age: parseAgeFromGroup(meta.age_group as string),
        gender: (meta.gender as string) || "",
        branch: (meta.branch as string) || "",
        participationType: (meta.participation_type as string) || "",
        pageContent: content,
        category: raw.category || "",
        subcategory: raw.subcategory || "",
        stage: raw.stage || "",
        metadata: {
          case_id: meta.case_id ?? raw.chunk_id,
          age: parseAgeFromGroup(meta.age_group as string),
          gender: (meta.gender as string) || "",
          branch: (meta.branch as string) || "",
          participation_type: (meta.participation_type as string) || "",
          category: raw.category || "",
          subcategory: raw.subcategory || "",
        },
      });
    } catch {
      continue;
    }
  }
}

function loadLegacyFormat(jsonlPath: string): void {
  const rawData = fs.readFileSync(jsonlPath, "utf-8");
  const lines = rawData.trim().split("\n");

  for (const line of lines) {
    try {
      const raw: LegacyRawCase = JSON.parse(line);
      const pageContent = buildLegacyPageContent(raw);
      if (!pageContent.trim()) continue;

      documents.push({
        caseId: raw.case_id,
        title: raw.title || "",
        age: raw.age ?? null,
        gender: raw.gender || "",
        branch: raw.branch || "",
        participationType: raw.participation_type || "",
        pageContent,
        category: "상담사례",
        subcategory: raw.participation_type || "",
        stage: "전체",
        metadata: {
          case_id: raw.case_id,
          age: raw.age ?? null,
          gender: raw.gender || "",
          branch: raw.branch || "",
          participation_type: raw.participation_type || "",
          category: "상담사례",
          subcategory: raw.participation_type || "",
        },
      });
    } catch {
      continue;
    }
  }
}

export function initRAG(): void {
  documents = [];

  const newFormatPath = path.join(__dirname, "CAREER_rag_knowledge_base.jsonl");
  const legacyPath = path.join(__dirname, "kjobs_cases.jsonl");

  if (fs.existsSync(newFormatPath)) {
    loadNewFormat(newFormatPath);
    console.log(`[RAG] Loaded ${documents.length} documents from CAREER_rag_knowledge_base.jsonl`);
  } else if (fs.existsSync(legacyPath)) {
    loadLegacyFormat(legacyPath);
    console.log(`[RAG] Loaded ${documents.length} documents from kjobs_cases.jsonl (legacy fallback)`);
  } else {
    console.error("[RAG] No RAG data file found!");
    return;
  }

  computeTfIdf();
  console.log(`[RAG] Initialized with ${documents.length} case documents from JSONL`);
}

export function retrieveSimilarCases(
  query: string,
  topK: number = 3
): CaseDocument[] {
  const queryTokens = tokenize(query);
  const qTf: Record<string, number> = {};
  for (const t of queryTokens) {
    qTf[t] = (qTf[t] || 0) + 1;
  }

  const queryTerms: string[] = [];
  const queryWeights: number[] = [];
  for (const term of Object.keys(qTf)) {
    const idf = idfLookup[term] || 1;
    queryTerms.push(term);
    queryWeights.push(qTf[term] * idf);
  }
  const queryVec: DocVector = { terms: queryTerms, weights: queryWeights };

  const scored = documents.map((doc, idx) => ({
    doc,
    score: cosineSimilarity(queryVec, docVectors[idx]),
  }));

  scored.sort((a, b) => b.score - a.score);
  const results = scored.slice(0, topK).filter((s) => s.score > 0);

  console.log(
    `[RAG] Query: "${query.substring(0, 60)}..." → Retrieved chunk_ids: [${results.map((r) => r.doc.caseId).join(", ")}] (scores: [${results.map((r) => r.score.toFixed(3)).join(", ")}])`
  );

  return results.map((r) => r.doc);
}

initRAG();
