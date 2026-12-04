import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { db } from '@/lib/db'
import { users, access } from '@/lib/schema'
import { and, eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'

export async function currentUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return null
  const [user] = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role }).from(users).where(eq(users.id, session.user.id)).limit(1)
  return user || null
}
export async function requireUser() { const user = await currentUser(); if (!user) redirect('/entrar'); return user }
export async function requireAdmin() { const user = await requireUser(); if (user.role !== 'admin') redirect('/minha-area'); return user }
export async function canRead(content, user) {
  if (content.visibility === 'livre' || user?.role === 'admin') return true
  if (!user) return false
  if (content.visibility === 'cadastrado') return true
  const [grant] = await db.select({ id: access.id }).from(access).where(and(eq(access.userId, user.id), eq(access.contentId, content.id))).limit(1)
  return !!grant
}
