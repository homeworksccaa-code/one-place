import PortalShell from '@/components/oneplace/PortalShell'
import Library from '@/components/oneplace/Library'
import { catalog } from '@/lib/catalog'
export default async function Page() { const data = await catalog('video'); return <PortalShell eyebrow="ONEPLACE / APRENDER" title="Vídeos" description="Assista aos conteúdos e pratique no seu ritmo."><Library {...data} kind="video" /></PortalShell> }
