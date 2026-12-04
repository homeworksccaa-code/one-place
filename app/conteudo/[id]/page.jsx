import PortalShell from '@/components/oneplace/PortalShell'
import { currentUser, canRead } from '@/lib/security'
import { db } from '@/lib/db'
import { contents } from '@/lib/schema'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import Library from '@/components/oneplace/Library'
export default async function Page({ params }) {
  const { id } = await params
  const [item] = await db.select().from(contents).where(eq(contents.id, id)).limit(1)
  if (!item) notFound()
  const user = await currentUser(), allowed = await canRead(item, user)
  const safe = { id: item.id, title: item.title, description: item.description, track: item.track, category: item.category, level: item.level, allowed, source: allowed && item.type === 'video' ? item.source : null }
  return <PortalShell eyebrow="ONEPLACE / CONTEÚDO" title={item.title} description={item.description}>{item.type === 'pdf' || item.type === 'video' || !allowed ? <Library items={[safe]} user={user ? { name: user.name, email: user.email } : null} kind={item.type} /> : item.type === 'texto' ? <p className="whitespace-pre-wrap leading-relaxed text-white/75">{item.source}</p> : <a href={item.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Abrir conteúdo externo</a>}</PortalShell>
}
