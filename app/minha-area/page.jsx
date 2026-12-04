import PortalShell from '@/components/oneplace/PortalShell'
import { requireUser } from '@/lib/security'
import { db } from '@/lib/db'
import { contents, access, messages, materials } from '@/lib/schema'
import { and, eq, desc } from 'drizzle-orm'

export default async function Page() {
  const user = await requireUser()
  const [granted, notes, files] = await Promise.all([
    db.select({ id: contents.id, title: contents.title, type: contents.type }).from(access).innerJoin(contents, eq(access.contentId, contents.id)).where(and(eq(access.userId, user.id), eq(contents.visibility, 'restrito'))),
    db.select().from(messages).where(eq(messages.userId, user.id)).orderBy(desc(messages.createdAt)),
    db.select().from(materials).where(eq(materials.userId, user.id)).orderBy(desc(materials.createdAt)),
  ])
  return <PortalShell eyebrow="ONEPLACE / MINHA ÁREA" title={`Olá, ${user.name}`} description="Tudo o que você precisa para continuar aprendendo, em um só lugar."><div className="grid gap-6 lg:grid-cols-3"><section className="border border-white/15 p-7"><h2 className="text-xl uppercase">Meus conteúdos</h2>{granted.length ? <ul className="mt-6 flex flex-col gap-4">{granted.map(item => <li key={item.id}><a href={`/conteudo/${item.id}`} className="text-white/70 underline underline-offset-4 hover:text-white">{item.title}</a></li>)}</ul> : <p className="mt-6 text-sm leading-relaxed text-white/60">Você ainda não tem conteúdos liberados. Explore a biblioteca para começar.</p>}<div className="mt-6 flex gap-4 text-sm"><a className="underline underline-offset-4" href="/gramatica">Gramática</a><a className="underline underline-offset-4" href="/videos">Vídeos</a></div></section><section className="border border-white/15 p-7"><h2 className="text-xl uppercase">Recados do professor</h2>{notes.length ? <ul className="mt-6 flex flex-col gap-5">{notes.map(note => <li key={note.id} className="whitespace-pre-wrap text-sm leading-relaxed text-white/70">{note.body}</li>)}</ul> : <p className="mt-6 text-sm leading-relaxed text-white/60">Nenhum recado por enquanto. Quando seu professor enviar uma mensagem, ela aparecerá aqui.</p>}</section><section className="border border-white/15 p-7"><h2 className="text-xl uppercase">Materiais para você</h2>{files.length ? <ul className="mt-6 flex flex-col gap-4">{files.map(file => <li key={file.id}><a className="text-white/70 underline underline-offset-4 hover:text-white" href={file.kind === 'pdf' ? `/api/material/${file.id}` : file.source} target="_blank" rel="noopener noreferrer">{file.title}</a></li>)}</ul> : <p className="mt-6 text-sm leading-relaxed text-white/60">Ainda não há materiais para você. Seus próximos materiais aparecerão aqui.</p>}</section></div></PortalShell>
}
