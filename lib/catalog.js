import { db } from '@/lib/db'
import { contents, access } from '@/lib/schema'
import { eq, desc } from 'drizzle-orm'
import { currentUser } from '@/lib/security'

export async function catalog(type) {
  const user = await currentUser()
  const all = await db.select().from(contents).where(eq(contents.type, type)).orderBy(desc(contents.createdAt))
  const grants = user ? await db.select({ contentId: access.contentId }).from(access).where(eq(access.userId, user.id)) : []
  const ids = new Set(grants.map(grant => grant.contentId))
  return { user: user ? { name: user.name, email: user.email } : null, items: all.map(item => { const allowed = item.visibility === 'livre' || user?.role === 'admin' || (item.visibility === 'cadastrado' && !!user) || (item.visibility === 'restrito' && ids.has(item.id)); return { id: item.id, title: item.title, description: item.description, track: item.track, category: item.category, level: item.level, allowed, source: allowed && item.type === 'video' ? item.source : null } }) }
}
