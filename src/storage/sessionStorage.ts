import { openDB } from "idb";
import type { GameSession } from "../domain/types";

const DB_NAME = "heart2heart_local_db";
const DB_VERSION = 1;
const SESSION_STORE = "sessions";

async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(SESSION_STORE)) {
        db.createObjectStore(SESSION_STORE, {
          keyPath: "id",
        });
      }
    },
  });
}

export async function saveSession(session: GameSession): Promise<void> {
  const db = await getDB();
  await db.put(SESSION_STORE, session);
}

export async function getSession(
  sessionId: string
): Promise<GameSession | undefined> {
  const db = await getDB();
  return db.get(SESSION_STORE, sessionId);
}

export async function getAllSessions(): Promise<GameSession[]> {
  const db = await getDB();
  return db.getAll(SESSION_STORE);
}

export async function deleteSession(sessionId: string): Promise<void> {
  const db = await getDB();
  await db.delete(SESSION_STORE, sessionId);
}

export async function clearSessions(): Promise<void> {
  const db = await getDB();
  await db.clear(SESSION_STORE);
}