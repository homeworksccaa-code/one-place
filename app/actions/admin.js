'use server'
import { db } from '@/lib/db'
import { users, contents, access, messages, materials } from '@/lib/schema'
import { requireAdmin } from '@/lib/security'
import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { put } from '@vercel/blob'

const str = (f, key, max = 1000) => String(f.get(key) || '').trim().slice(0, max)
const validId = id => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(id)
function validUrl(value) { try { const u = new URL(value); return ['http:', 'https:'].includes(u.protocol) } catch { return false } }
function youtube(value) { try { const u = new URL(value); return ['youtube.com','www.youtube.com','m.youtube.com','youtu.be'].includes(u.hostname) && u.protocol === 'https:' } catch { return false } }
async function savePdf(file) {
  if (!(file instanceof File) || !file.size || file.size > 18 * 1024 * 1024 || file.type !== 'application/pdf') throw new Error('Envie um PDF de até 18 MB.')
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (String.fromCharCode(...bytes.slice(0, 5)) !== '%PDF-') throw new Error('Arquivo PDF inválido.')
  const blob = await put(`oneplace/${crypto.randomUUID()}.pdf`, bytes, { access: 'private', contentType: 'application/pdf' })
  return blob.pathname
}
function refresh() { revalidatePath('/painel'); revalidatePath('/gramatica'); revalidatePath('/videos'); revalidatePath('/minha-area') }

export async function saveContent(form) {
  await requireAdmin()
  const id = str(form, 'id', 100), title = str(form, 'title', 200), description = str(form, 'description', 4000), type = str(form, 'type', 20), track = str(form, 'track', 30), category = str(form, 'category', 100), level = str(form, 'level', 2), visibility = str(form, 'visibility', 20)
  if (!title || !category || !['pdf','video','link','texto'].includes(type) || !['Inglês','Português'].includes(track) || !['A1','A2','B1','B2','C1','C2'].includes(level) || !['livre','cadastrado','restrito'].includes(visibility)) throw new Error('Confira os campos do conteúdo.')
  let source = str(form, 'source', 4000)
  const file = form.get('file')
  if (type === 'pdf') {
    if (file instanceof File && file.size) source = await savePdf(file)
    else if (id && validId(id)) { const [existing] = await db.select({ source: contents.source, type: contents.type }).from(contents).where(eq(contents.id, id)); if (existing?.type === 'pdf') source = existing.source }
    if (!source || !source.startsWith('oneplace/')) throw new Error('Envie um PDF.')
  } else if (type === 'video' ? !youtube(source) : type === 'link' ? !validUrl(source) : !source) throw new Error('Informe uma fonte válida.')
  const values = { title, description, type, source, track, category, level, visibility }
  if (id && validId(id)) await db.update(contents).set(values).where(eq(contents.id, id))
  else await db.insert(contents).values({ id: crypto.randomUUID(), ...values })
  refresh()
}
export async function deleteContent(form) { await requireAdmin(); const id = str(form, 'id', 100); if (!validId(id)) throw new Error('Conteúdo inválido'); await db.delete(access).where(eq(access.contentId, id)); await db.delete(contents).where(eq(contents.id, id)); refresh() }
export async function toggleAccess(form) { await requireAdmin(); const userId = str(form, 'userId', 100), contentId = str(form, 'contentId', 100); if (!validId(userId) || !validId(contentId)) throw new Error('Acesso inválido'); const [student] = await db.select({ id: users.id }).from(users).where(and(eq(users.id, userId), eq(users.role, 'aluno'))); const [content] = await db.select({ id: contents.id }).from(contents).where(and(eq(contents.id, contentId), eq(contents.visibility, 'restrito'))); if (!student || !content) throw new Error('Aluno ou conteúdo não encontrado'); if (form.get('remove') === '1') await db.delete(access).where(and(eq(access.userId, userId), eq(access.contentId, contentId))); else await db.insert(access).values({ id: crypto.randomUUID(), userId, contentId }).onConflictDoNothing(); refresh() }
export async function sendMessage(form) { await requireAdmin(); const userId = str(form, 'userId', 100), body = str(form, 'body', 4000); if (!validId(userId) || !body) throw new Error('Informe o recado'); const [student] = await db.select({ id: users.id }).from(users).where(and(eq(users.id, userId), eq(users.role, 'aluno'))); if (!student) throw new Error('Aluno não encontrado'); await db.insert(messages).values({ id: crypto.randomUUID(), userId, body }); refresh() }
export async function sendMaterial(form) { await requireAdmin(); const userId = str(form, 'userId', 100), title = str(form, 'title', 200), kind = str(form, 'kind', 10); if (!validId(userId) || !title || !['pdf','link'].includes(kind)) throw new Error('Material inválido'); const [student] = await db.select({ id: users.id }).from(users).where(and(eq(users.id, userId), eq(users.role, 'aluno'))); if (!student) throw new Error('Aluno não encontrado'); const source = kind === 'pdf' ? await savePdf(form.get('file')) : str(form, 'source', 4000); if (kind === 'link' && !validUrl(source)) throw new Error('Link inválido'); await db.insert(materials).values({ id: crypto.randomUUID(), userId, title, kind, source }); refresh() }
