import PortalShell from '@/components/oneplace/PortalShell'
import Library from '@/components/oneplace/Library'
import { catalog } from '@/lib/catalog'
export default async function Page() { const data = await catalog('pdf'); return <PortalShell eyebrow="ONEPLACE / APRENDER" title="Gramática" description="Explore materiais de gramática e aprenda no seu ritmo."><Library {...data} kind="pdf" /></PortalShell> }
