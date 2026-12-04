import { db } from '@/lib/db'
import { contents } from '@/lib/schema'
import { currentUser, canRead } from '@/lib/security'
import { eq } from 'drizzle-orm'
import { get } from '@vercel/blob'
export async function GET(request, { params }) {
  const { id } = await params
  const [item] = await db.select().from(contents).where(eq(contents.id, id)).limit(1)
  if (!item || item.type !== 'pdf' || !item.source || !(await canRead(item, await currentUser()))) return new Response('Não encontrado', { status: 404 })
  const file = await get(item.source, { access: 'private' })
  if (!file || file.statusCode !== 200) return new Response('Não encontrado', { status: 404 })
  return new Response(file.stream, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } })
}
