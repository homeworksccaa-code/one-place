import { db } from '@/lib/db'
import { materials } from '@/lib/schema'
import { currentUser } from '@/lib/security'
import { and, eq } from 'drizzle-orm'
import { get } from '@vercel/blob'
export async function GET(request, { params }) {
  const user = await currentUser(); if (!user) return new Response('Não encontrado', { status: 404 })
  const { id } = await params
  const [item] = await db.select().from(materials).where(and(eq(materials.id, id), eq(materials.userId, user.id))).limit(1)
  if (!item || item.kind !== 'pdf') return new Response('Não encontrado', { status: 404 })
  const file = await get(item.source, { access: 'private' })
  if (!file || file.statusCode !== 200) return new Response('Não encontrado', { status: 404 })
  return new Response(file.stream, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } })
}
