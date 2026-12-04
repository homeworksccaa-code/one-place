import PortalShell from '@/components/oneplace/PortalShell'
import AuthForm from '@/components/oneplace/AuthForm'
import { currentUser } from '@/lib/security'
import { redirect } from 'next/navigation'
export default async function Page() { if (await currentUser()) redirect('/minha-area'); return <PortalShell eyebrow="ONEPLACE / SUA CONTA" title="Entrar" description="Acesse seus conteúdos, recados e materiais em um só lugar."><AuthForm /></PortalShell> }
