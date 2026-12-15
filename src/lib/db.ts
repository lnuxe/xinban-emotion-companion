import Dexie, { type Table } from 'dexie'
import type { ChatMessage, Session } from './types'

class XinbanDB extends Dexie {
  sessions!: Table<Session, string>
  messages!: Table<ChatMessage, string>

  constructor() {
    super('xinban_emotion_companion')
    this.version(1).stores({
      sessions: 'id, updatedAt',
      messages: 'id, sessionId, createdAt',
    })
  }
}

export const db = new XinbanDB()

export async function listSessions(): Promise<Session[]> {
  const all = await db.sessions.orderBy('updatedAt').reverse().toArray()
  return all
}

export async function listMessages(sessionId: string): Promise<ChatMessage[]> {
  return db.messages.where('sessionId').equals(sessionId).sortBy('createdAt')
}

export async function saveMessage(msg: ChatMessage) {
  await db.messages.put(msg)
}

export async function deleteSessionCascade(sessionId: string) {
  await db.messages.where('sessionId').equals(sessionId).delete()
  await db.sessions.delete(sessionId)
}

export async function clearEverything() {
  await db.messages.clear()
  await db.sessions.clear()
}
