import { db } from "./db";
import { sessions, type InsertSession, type Session, type EvaluationResult } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createSession(data: InsertSession): Promise<Session>;
  updateSessionMessages(id: number, messages: { role: string; content: string }[]): Promise<void>;
  updateSessionEvaluation(id: number, evaluation: EvaluationResult): Promise<void>;
  getSession(id: number): Promise<Session | null>;
  listSessions(): Promise<Session[]>;
  deleteSession(id: number): Promise<void>;
}

export class PgStorage implements IStorage {
  async createSession(data: InsertSession): Promise<Session> {
    const [session] = await db.insert(sessions).values(data as any).returning();
    return session;
  }

  async updateSessionMessages(id: number, messages: { role: string; content: string }[]): Promise<void> {
    await db.update(sessions)
      .set({
        messages,
        messageCount: messages.length,
        updatedAt: new Date(),
      })
      .where(eq(sessions.id, id));
  }

  async updateSessionEvaluation(id: number, evaluation: EvaluationResult): Promise<void> {
    await db.update(sessions)
      .set({
        evaluation,
        updatedAt: new Date(),
      })
      .where(eq(sessions.id, id));
  }

  async getSession(id: number): Promise<Session | null> {
    const [session] = await db.select().from(sessions).where(eq(sessions.id, id)).limit(1);
    return session || null;
  }

  async listSessions(): Promise<Session[]> {
    return db.select().from(sessions).orderBy(desc(sessions.createdAt)).limit(100);
  }

  async deleteSession(id: number): Promise<void> {
    await db.delete(sessions).where(eq(sessions.id, id));
  }
}

export const storage = new PgStorage();
